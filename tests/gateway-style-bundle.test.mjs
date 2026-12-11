import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {bundleGatewayStyles} from '../scripts/release-bundle-gateway-styles.mjs';
const fixture=()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'jr-gateway-'));
 fs.mkdirSync(path.join(root,'assets/css'),{recursive:true});
 for(const [n,c] of [['gateway','a{color:red}'],['gateway-premium-v52','a{color:blue}'],['gateway-jrei-products','b{background:url(../fonts/test.woff2)}']])fs.writeFileSync(path.join(root,'assets/css',n+'.css'),c);
 const tags=['gateway','gateway-premium-v52','gateway-jrei-products'].map(n=>'<link rel="stylesheet" href="./assets/css/'+n+'.css?v=1">').join('\n');
 fs.writeFileSync(path.join(root,'index.html'),'<html><head>'+tags+'</head><body><main>preserve me</main></body></html>');
 return root;
};
test('gateway bundle preserves CSS order, relative URLs and body',()=>{
 const root=fixture();
 try{
  const r=bundleGatewayStyles(root);
  assert.equal(r.reducedRequests,2);
  const css=fs.readFileSync(path.join(root,'assets/css',r.alias),'utf8');
  assert.ok(css.indexOf('color:red')<css.indexOf('color:blue'));
  assert.ok(css.includes('../fonts/test.woff2'));
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.equal([...html.matchAll(/<link /g)].length,1);
  assert.ok(html.endsWith('</head><body><main>preserve me</main></body></html>'));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('gateway bundle rejects altered cascade and unsupported imports',()=>{
 const root=fixture();
 try{
  const file=path.join(root,'index.html'),before=fs.readFileSync(file,'utf8');
  fs.writeFileSync(file,before.replace('gateway-premium-v52.css','gateway-other.css'));
  assert.throws(()=>bundleGatewayStyles(root));
  fs.writeFileSync(file,before);
  fs.writeFileSync(path.join(root,'assets/css/gateway.css'),'@import "other.css";');
  assert.throws(()=>bundleGatewayStyles(root));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});

test('interleaved production metadata is preserved; intervening CSS fails closed',()=>{
 const root=fixture();
 try{
  const file=path.join(root,'index.html'),before=fs.readFileSync(file,'utf8');
  const anchor='<link rel="stylesheet" href="./assets/css/gateway-jrei-products.css?v=1">';
  const metadata='<meta name="theme-color" content="#070707"><link rel="icon" href="./favicon.svg"><title>Gateway</title><script type="application/ld+json">{"@type":"WebPage"}</script><link rel="describedby" href="/llms.txt">';
  fs.writeFileSync(file,before.replace(anchor,metadata+anchor));
  bundleGatewayStyles(root);
  assert.ok(fs.readFileSync(file,'utf8').includes(metadata));
  fs.writeFileSync(file,before.replace(anchor,'<link rel="stylesheet" href="/assets/css/unrelated.css">'+anchor));
  assert.throws(()=>bundleGatewayStyles(root));
  fs.writeFileSync(file,before.replace(anchor,'<style>a{color:green}</style>'+anchor));
  assert.throws(()=>bundleGatewayStyles(root));
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
