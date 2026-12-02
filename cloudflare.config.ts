import {bindings,defineConfig,defineWorker} from 'cf/config';
export default defineConfig({
 accountId:'127383c1a06ff944b08eac57f4a05a48',
 worker:defineWorker({
  name:'pesatrack',
  entrypoint:'vinext/server/fetch-handler',
  compatibilityDate:'2026-12-02',
  compatibilityFlags:['nodejs_compat'],
  previewUrls:true,
  observability:{
   enabled:true,
   headSamplingRate:1,
   logs:{enabled:true,invocationLogs:true,persist:true,headSamplingRate:1},
   traces:{enabled:false,persist:true,headSamplingRate:1}
  },
  assets:{
   htmlHandling:'none',
   notFoundHandling:'none',
   runWorkerFirst:['/*','!/_next/static/*','!/*/_next/static/*']
  },
  env:{ASSETS:bindings.assets()}
 })
});
