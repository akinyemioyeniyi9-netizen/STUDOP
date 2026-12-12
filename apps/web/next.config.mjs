const basePath=process.env.NEXT_PUBLIC_STUDOP_BASE_PATH||'';
if(basePath!==''&&basePath!=='/STUDOP')throw new Error('Unqualified StudOp base path');
const config={output:'export',trailingSlash:true,images:{unoptimized:true},basePath};
export default config;
