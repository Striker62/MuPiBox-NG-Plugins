using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;

// Standalone local-only launcher. No MuPiBox core, remote service or installation.
internal static class Launcher {
    static readonly string Root=AppDomain.CurrentDomain.BaseDirectory;
    static readonly string Data=Path.Combine(Root,"Daten");
    static readonly object StateLock=new object();
    static readonly JavaScriptSerializer Json=new JavaScriptSerializer {MaxJsonLength=65536,RecursionLimit=16};
    static TcpListener listener;
    static volatile bool stopping;
    static int port;
    static string token,origin;
    static NotifyIcon tray;
    static string Hash(string value) {using(var sha=SHA256.Create())return BitConverter.ToString(sha.ComputeHash(Encoding.UTF8.GetBytes(value))).Replace("-","").Substring(0,24);}
    [STAThread] static void Main(string[] args) {
        bool headless=Array.IndexOf(args,"--headless")>=0;
        bool fresh;
        using(var mutex=new Mutex(true,"Local\\MuppiAdvent-"+Hash(Root.ToLowerInvariant()),out fresh)) {
            if(!fresh) {try {OpenBrowser("http://127.0.0.1:"+File.ReadAllText(Path.Combine(Data,"port.txt")).Trim()+"/");}catch {MessageBox.Show("Der Kalender läuft bereits. Bitte das Symbol im Infobereich öffnen.","Adventskalender");}return;}
            try {
                Directory.CreateDirectory(Data);
                listener=new TcpListener(IPAddress.Loopback,0);listener.Start(8);port=((IPEndPoint)listener.LocalEndpoint).Port;
                origin="http://127.0.0.1:"+port;
                using(var rng=RandomNumberGenerator.Create()){var bytes=new byte[24];rng.GetBytes(bytes);token=Convert.ToBase64String(bytes);}
                File.WriteAllText(Path.Combine(Data,"port.txt"),port.ToString(CultureInfo.InvariantCulture));
                Application.EnableVisualStyles();
                if(!headless) {
                    tray=new NotifyIcon {Icon=File.Exists(Path.Combine(Root,"assets","kalender.ico"))?new Icon(Path.Combine(Root,"assets","kalender.ico")):SystemIcons.Information,Text="Muppi Adventskalender",Visible=true};
                    var menu=new ContextMenuStrip();menu.Items.Add("Kalender öffnen",null,(s,e)=>OpenBrowser(origin+"/"));menu.Items.Add("Beenden",null,(s,e)=>Quit());tray.ContextMenuStrip=menu;tray.DoubleClick+=(s,e)=>OpenBrowser(origin+"/");
                }
                var thread=new Thread(AcceptLoop){IsBackground=true};thread.Start();
                if(!headless)OpenBrowser(origin+"/");
                Application.Run();
            } catch(Exception ex) {try{File.WriteAllText(Path.Combine(Data,"startfehler.txt"),ex.ToString());}catch{}if(!headless)MessageBox.Show("Der Kalender konnte nicht gestartet werden:\n"+ex.Message,"Adventskalender");}
            finally {stopping=true;if(listener!=null)listener.Stop();if(tray!=null)tray.Dispose();try{File.Delete(Path.Combine(Data,"port.txt"));}catch{} }
        }
    }
    static void OpenBrowser(string url){
        // A broken Windows HTTP association must not stop the calendar server.
        try{Process.Start(new ProcessStartInfo(url){UseShellExecute=true});return;}catch{}
        foreach(var browser in BrowserCandidates()) {
            if(!File.Exists(browser))continue;
            try{Process.Start(new ProcessStartInfo(browser,"\""+url+"\""){UseShellExecute=false});return;}catch{}
        }
        using(var dialog=new Form {Text="Kalender im Browser öffnen",Width=570,Height=210,StartPosition=FormStartPosition.CenterScreen,FormBorderStyle=FormBorderStyle.FixedDialog,MaximizeBox=false,MinimizeBox=false}) {
            var explanation=new Label {Left=18,Top=18,Width=520,Height=48,Text="Windows konnte den Browser nicht automatisch öffnen. Der Kalender läuft. Diese Adresse im Browser öffnen:"};
            var address=new TextBox {Left=18,Top=72,Width=520,ReadOnly=true,Text=url};
            var copy=new Button {Left=18,Top=114,Width=180,Text="Adresse kopieren"};copy.Click+=(s,e)=>{try{Clipboard.SetText(url);}catch{address.Focus();address.SelectAll();}};
            var close=new Button {Left=358,Top=114,Width=180,Text="Weiter"};close.Click+=(s,e)=>dialog.Close();
            dialog.Controls.AddRange(new Control[]{explanation,address,copy,close});dialog.ShowDialog();
        }
    }
    static IEnumerable<string> BrowserCandidates(){
        var roots=new[]{Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)};
        foreach(var relative in new[]{@"Microsoft\Edge\Application\msedge.exe",@"Mozilla Firefox\firefox.exe",@"Google\Chrome\Application\chrome.exe"})
            foreach(var root in roots)if(!string.IsNullOrEmpty(root))yield return Path.Combine(root,relative);
    }
    static void Quit(){stopping=true;if(listener!=null)listener.Stop();Application.Exit();}
    static void AcceptLoop(){while(!stopping){try {var client=listener.AcceptTcpClient();ThreadPool.QueueUserWorkItem(_=>Handle(client));}catch {if(stopping)return;}}}
    static string Serialize(object obj){lock(Json)return Json.Serialize(obj);}
    static object Parse(string value){lock(Json)return Json.DeserializeObject(value);}
    static void Handle(TcpClient client) {
        using(client) {
            client.ReceiveTimeout=10000;client.SendTimeout=15000;
            try {using(var stream=client.GetStream()) {
                var bytes=new List<byte>();int matched=0;
                while(bytes.Count<16384){int b=stream.ReadByte();if(b<0)return;bytes.Add((byte)b);matched=(b==new byte[]{13,10,13,10}[matched])?matched+1:(b==13?1:0);if(matched==4)break;}
                if(matched!=4){Reply(stream,431,"Request too large","text/plain",new byte[0],null,false);return;}
                var lines=Encoding.ASCII.GetString(bytes.ToArray()).Split(new[]{"\r\n"},StringSplitOptions.None);var request=lines[0].Split(' ');
                if(request.Length!=3)return;
                var headers=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
                for(int i=1;i<lines.Length;i++){int colon=lines[i].IndexOf(':');if(colon>0)headers[lines[i].Substring(0,colon).Trim()]=lines[i].Substring(colon+1).Trim();}
                string host;if(!headers.TryGetValue("Host",out host)||host!="127.0.0.1:"+port){Reply(stream,403,"Forbidden","text/plain",new byte[0],null,false);return;}
                string path;try {path=Uri.UnescapeDataString(request[1].Split('?')[0]);}catch {Reply(stream,400,"Bad path","text/plain",new byte[0],null,false);return;}
                bool head=request[0]=="HEAD";
                if(request[0]=="POST") {
                    string sentOrigin,sentToken;if(!headers.TryGetValue("Origin",out sentOrigin)||sentOrigin!=origin||!headers.TryGetValue("X-Calendar-Token",out sentToken)||sentToken!=token){Reply(stream,403,"Forbidden","text/plain",new byte[0],null,false);return;}
                    if(path!="/api/state"&&path!="/api/quit"){Reply(stream,404,"Not found","text/plain",new byte[0],null,false);return;}
                    long length;string raw;if(!headers.TryGetValue("Content-Length",out raw)||!long.TryParse(raw,out length)||length<0||length>65536){Reply(stream,413,"Too large","text/plain",new byte[0],null,false);return;}
                    byte[] body=new byte[(int)length];int read=0;while(read<body.Length){int n=stream.Read(body,read,body.Length-read);if(n==0)return;read+=n;}
                    if(path=="/api/quit"){JsonReply(stream,new{ok=true});ThreadPool.QueueUserWorkItem(_=>{Thread.Sleep(150);Quit();});return;}
                    object parsed;try {parsed=NormalizeState(Parse(Encoding.UTF8.GetString(body)));}catch {Reply(stream,400,"Invalid state","text/plain",Encoding.UTF8.GetBytes("Ungültige Einstellungen"),null,false);return;}
                    try {SaveState(parsed);JsonReply(stream,new{ok=true});}catch {Reply(stream,500,"Cannot save","text/plain",Encoding.UTF8.GetBytes("Auf dem Stick konnte nicht gespeichert werden. Bitte Schreibschutz und freien Platz prüfen."),null,false);}return;
                }
                if(request[0]!="GET"&&!head){Reply(stream,405,"Method not allowed","text/plain",new byte[0],null,false);return;}
                if(path=="/api/library"){JsonReply(stream,Library());return;}
                if(path=="/api/state"){JsonReply(stream,ReadState());return;}
                if(path.StartsWith("/api/",StringComparison.Ordinal)){Reply(stream,404,"Not found","text/plain",new byte[0],null,head);return;}
                var file=SafeFile(path=="/"?"/index.html":path);
                if(file==null||!File.Exists(file)){Reply(stream,404,"Not found","text/plain",new byte[0],null,head);return;}
                SendFile(stream,file,headers,head);
            }}catch(Exception){/* A disconnected browser must not terminate the local server. */}
        }
    }
    static string SafeFile(string path) {
        if(!path.StartsWith("/")||path.Contains("\\")||path.Contains(":")||Regex.IsMatch(path,"[\\x00-\\x1f]"))return null;
        var parts=path.TrimStart('/').Split('/');foreach(var part in parts)if(part.Length==0||part.StartsWith("."))return null;
        if(parts.Length==1) {if(parts[0]!="index.html"&&parts[0]!="app.js"&&parts[0]!="model.js"&&parts[0]!="style.css")return null;}
        else if(parts[0]!="assets"&&parts[0]!="Bilder"&&parts[0]!="Hoerspiele"&&parts[0]!="Hintergrund")return null;
        string current=Root;foreach(var part in parts){current=Path.Combine(current,part);if((File.Exists(current)||Directory.Exists(current))&&(File.GetAttributes(current)&FileAttributes.ReparsePoint)!=0)return null;}
        string full=Path.GetFullPath(current);if(!full.StartsWith(Root,StringComparison.OrdinalIgnoreCase))return null;
        return Mime(full)==null?null:full;
    }
    static string Mime(string path) {
        switch(Path.GetExtension(path).ToLowerInvariant()) {
            case ".html":return "text/html; charset=utf-8";case ".js":return "text/javascript; charset=utf-8";case ".css":return "text/css; charset=utf-8";
            case ".jpg":case ".jpeg":return "image/jpeg";case ".png":return "image/png";case ".webp":return "image/webp";case ".gif":return "image/gif";case ".ico":return "image/x-icon";
            case ".mp3":return "audio/mpeg";case ".m4a":return "audio/mp4";case ".ogg":return "audio/ogg";case ".wav":return "audio/wav";case ".flac":return "audio/flac";default:return null;
        }
    }
    static void JsonReply(Stream stream,object value){Reply(stream,200,"OK","application/json; charset=utf-8",Encoding.UTF8.GetBytes(Serialize(value)),null,false);}
    static void Header(Stream stream,int status,string reason,string type,long length,string extra) {
        string h="HTTP/1.1 "+status+" "+reason+"\r\nContent-Type: "+type+"\r\nContent-Length: "+length+"\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nReferrer-Policy: no-referrer\r\nContent-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob:; media-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'\r\n"+extra+"\r\n";
        var data=Encoding.ASCII.GetBytes(h);stream.Write(data,0,data.Length);
    }
    static void Reply(Stream stream,int code,string reason,string mime,byte[] body,string extra,bool head){Header(stream,code,reason,mime,body.Length,extra);if(!head)stream.Write(body,0,body.Length);}
    static void SendFile(Stream stream,string path,Dictionary<string,string> headers,bool head) {
        using(var file=new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.ReadWrite)) {
            long size=file.Length,start=0,end=size-1;bool partial=false;string range;
            if(headers.TryGetValue("Range",out range)) {
                var m=Regex.Match(range,"^bytes=([0-9]*)-([0-9]*)$");long first=0,last=0;
                bool valid=m.Success&&(m.Groups[1].Value.Length>0||m.Groups[2].Value.Length>0);
                if(valid&&m.Groups[1].Value.Length>0){valid=long.TryParse(m.Groups[1].Value,out first);if(m.Groups[2].Value.Length>0)valid=valid&&long.TryParse(m.Groups[2].Value,out last);else last=end;start=first;end=Math.Min(last,end);}
                else if(valid){valid=long.TryParse(m.Groups[2].Value,out last)&&last>0;start=Math.Max(0,size-last);}
                if(!valid||start<0||start>=size||end<start){Reply(stream,416,"Range not satisfiable","text/plain",new byte[0],"Content-Range: bytes */"+size+"\r\n",head);return;}partial=true;
            }
            long length=Math.Max(0,end-start+1);Header(stream,partial?206:200,partial?"Partial Content":"OK",Mime(path),length,"Accept-Ranges: bytes\r\n"+(partial?"Content-Range: bytes "+start+"-"+end+"/"+size+"\r\n":""));
            if(head)return;file.Position=start;var buffer=new byte[65536];while(length>0){int n=file.Read(buffer,0,(int)Math.Min(buffer.Length,length));if(n==0)break;stream.Write(buffer,0,n);length-=n;}
        }
    }
    static object Library() {
        var images=Scan("Bilder",false);var audio=Scan("Hoerspiele",true);var backgrounds=new List<object>();
        string folder=Path.Combine(Root,"Hintergrund");if(Directory.Exists(folder))foreach(var file in Directory.GetFiles(folder)){string mime=Mime(file);if(mime!=null&&mime.StartsWith("image/")&&SafeFile("/Hintergrund/"+Path.GetFileName(file))!=null)backgrounds.Add(new{name=Path.GetFileName(file),url="/Hintergrund/"+Uri.EscapeDataString(Path.GetFileName(file))});}
        return new {images=images,audio=audio,backgrounds=backgrounds,token=token,version="1.0.0"};
    }
    static object Scan(string directory,bool audio) {
        var result=new List<object>();string folder=Path.Combine(Root,directory);if(!Directory.Exists(folder))return result;
        int count=0;foreach(var file in Directory.GetFiles(folder)){if(++count>1024)break;string name=Path.GetFileName(file),mime=Mime(file);if(mime==null||!(audio?mime.StartsWith("audio/"):mime.StartsWith("image/")))continue;if(SafeFile("/"+directory+"/"+name)==null)continue;
            if(audio&&Regex.IsMatch(name,"Titelsong|Intro|Bonus",RegexOptions.IgnoreCase))continue;
            string stem=Path.GetFileNameWithoutExtension(name);var match=audio?Regex.Match(stem,@"\bTag[ ._-]*(\d{1,2})\b[ ._-]*(.*)$",RegexOptions.IgnoreCase):Match.Empty;
            if(!match.Success)match=Regex.Match(stem,@"^(\d{1,2})[ ._-]+(.*)$");
            int day;if(!match.Success||!int.TryParse(match.Groups[1].Value,out day)||day<1||day>24)continue;
            var info=new FileInfo(file);result.Add(new{day=day,title=match.Groups[2].Value.Trim(),name=name,url="/"+directory+"/"+Uri.EscapeDataString(name),key=Hash(name+":"+info.Length+":"+info.LastWriteTimeUtc.Ticks),size=info.Length});
        }return result;
    }
    static int Number(object value,int fallback,int min,int max){double n;return value!=null&&double.TryParse(Convert.ToString(value,CultureInfo.InvariantCulture),NumberStyles.Float,CultureInfo.InvariantCulture,out n)&&!double.IsNaN(n)&&!double.IsInfinity(n)&&n>=min&&n<=max?(int)n:fallback;}
    static bool Bool(Dictionary<string,object> obj,string key,bool fallback){return obj.ContainsKey(key)&&obj[key] is bool?(bool)obj[key]:fallback;}
    static object NormalizeState(object value) {
        var input=value as Dictionary<string,object>;if(input==null)throw new Exception();
        var opened=new List<string>();object raw;if(input.TryGetValue("opened",out raw)&&raw is object[])foreach(var x in (object[])raw){if(x is string&&Regex.IsMatch((string)x,@"^(20\d\d|2100)-(0[1-9]|1\d|2[0-4])$")&&!opened.Contains((string)x)&&opened.Count<240)opened.Add((string)x);}
        var progress=new Dictionary<string,object>();if(input.TryGetValue("progress",out raw)&&raw is Dictionary<string,object>)foreach(var pair in (Dictionary<string,object>)raw){var v=pair.Value as Dictionary<string,object>;if(v==null||!Regex.IsMatch(pair.Key,@"^([1-9]|1\d|2[0-4])$")||!v.ContainsKey("key")||!(v["key"] is string)||!Regex.IsMatch((string)v["key"],"^[A-F0-9]{24}$"))continue;progress[pair.Key]=new{key=v["key"],time=Number(v.ContainsKey("time")?v["time"]:null,0,0,86400)};}
        string background=input.ContainsKey("background")&&input["background"] is string?(string)input["background"]:"";if(background.Length>300||(!string.IsNullOrEmpty(background)&&!background.StartsWith("/Hintergrund/",StringComparison.Ordinal)))background="";
        return new {year=Number(input.ContainsKey("year")?input["year"]:null,DateTime.Now.Year,2020,2100),testMode=Bool(input,"testMode",false),shuffle=Bool(input,"shuffle",false),snow=Bool(input,"snow",true),speech=Bool(input,"speech",true),opened=opened,progress=progress,background=background};
    }
    static object ReadState(){lock(StateLock){foreach(var name in new[]{"einstellungen.json","einstellungen.json.bak"}){try {string path=Path.Combine(Data,name);if(File.Exists(path)&&new FileInfo(path).Length<=65536)return NormalizeState(Parse(File.ReadAllText(path,Encoding.UTF8)));}catch{}}return NormalizeState(new Dictionary<string,object>());}}
    static void SaveState(object state){lock(StateLock){string path=Path.Combine(Data,"einstellungen.json"),temp=path+".tmp",backup=path+".bak";File.WriteAllText(temp,Serialize(state),new UTF8Encoding(false));if(File.Exists(path)){try{File.Replace(temp,path,backup);return;}catch(IOException){File.Copy(path,backup,true);File.Copy(temp,path,true);File.Delete(temp);}}else File.Move(temp,path);}}
}
