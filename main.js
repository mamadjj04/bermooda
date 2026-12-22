const {app,BrowserWindow,shell}=require('electron');
function open(){
  const w=new BrowserWindow({width:1100,height:760,minWidth:380,title:'Bermooda',autoHideMenuBar:true,webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true}});
  w.webContents.setWindowOpenHandler(({url})=>{if(url.startsWith('https:'))shell.openExternal(url);return {action:'deny'}});
  w.webContents.on('will-navigate',e=>e.preventDefault());
  w.loadFile('www/index.html');
}
app.whenReady().then(()=>{open();app.on('activate',()=>BrowserWindow.getAllWindows().length||open())});
app.on('window-all-closed',()=>process.platform!=='darwin'&&app.quit());
