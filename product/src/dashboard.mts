import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { usageSummary } from './usage.mjs';
import type { DatabaseSync } from 'node:sqlite';
import {buildDashboardReport,parseDashboardFilters,reportCsv} from './dashboard-report.mjs';
const page=readFileSync(fileURLToPath(new URL('../dashboard/index.html',import.meta.url)));
export function startDashboard(db: DatabaseSync,port=0) {
  const server=createServer((req,res)=>{
    const address=server.address();
    if (!address || typeof address==='string' || req.headers.host !== `127.0.0.1:${address.port}`) { res.writeHead(403);return res.end('Erişim reddedildi'); }
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'");
    res.setHeader('X-Content-Type-Options','nosniff');
    const url=new URL(req.url ?? '/', 'http://localhost');
    if(req.method!=='GET'){res.writeHead(405);return res.end();}
    if(url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(page);}
    if(url.pathname==='/app.js'){res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'});return res.end(readFileSync(fileURLToPath(new URL('../dashboard/app.js',import.meta.url))));}
    if(url.pathname==='/style.css'){res.writeHead(200,{'Content-Type':'text/css; charset=utf-8'});return res.end(readFileSync(fileURLToPath(new URL('../dashboard/style.css',import.meta.url))));}
    if(url.pathname==='/api/usage'){
      try { const data=usageSummary(db,url.searchParams.get('provider'));res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});return res.end(JSON.stringify(data)); }
      catch {res.writeHead(400);return res.end('Geçersiz filtre');}
    }
    if(url.pathname==='/api/report' || url.pathname==='/api/export'){
      try {
        const params=new URLSearchParams(url.searchParams),format=params.get('format');
        if(url.pathname==='/api/export') {if(params.getAll('format').length!==1||!['csv','json'].includes(format??''))throw new Error('Geçersiz format');params.delete('format');}
        const report=buildDashboardReport(db,parseDashboardFilters(params));
        const isCsv=url.pathname==='/api/export'&&format==='csv';
        const body=isCsv?reportCsv(report):JSON.stringify(report);
        const headers:Record<string,string>={'Content-Type':isCsv?'text/csv; charset=utf-8':'application/json; charset=utf-8','Cache-Control':'no-store'};
        if(url.pathname==='/api/export')headers['Content-Disposition']=`attachment; filename="codebears-report.${isCsv?'csv':'json'}"`;
        res.writeHead(200,headers);return res.end(body);
      }catch{res.writeHead(400,{'Cache-Control':'no-store'});return res.end('Rapor oluşturulamadı: filtre veya kayıt sayısını kontrol edin');}
    }
    res.writeHead(404);res.end();
  });
  server.listen(port,'127.0.0.1');return server;
}
