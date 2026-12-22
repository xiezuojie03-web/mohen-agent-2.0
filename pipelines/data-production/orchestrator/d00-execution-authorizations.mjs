// Authority-side store for product-initiated D00 execution authorizations.
// The authority login holds no direct table privileges: both operations go
// through the two SECURITY DEFINER functions in the D00 authorization migration.
export function createD00ExecutionAuthorizationStore(db){
 if(typeof db?.query!=='function')throw Error('D00_EXECUTION_AUTHORIZATION_STORE_CONFIG_INVALID');
 function asJson(value){
  if(typeof value!=='string')return value;
  try{return JSON.parse(value);}catch{return null;}
 }
 return {
  async readApproval(runId){
   const result=await db.query(
    'select control.read_d00_execution_authorization($1::uuid) as authorization',[runId]);
   const row=result?.rows?.[0]?.authorization;
   return row?asJson(row):null;
  },
  async consumeAuthorization({runId,inputDigest,registryDigest,binding,jti,expiresAt,expectedConditions}){
   const result=await db.query(
    `select control.consume_d00_execution_authorization(
       $1::uuid,$2::text,$3::text,$4::jsonb,$5::text,$6::timestamptz,$7::jsonb) as result`,
    [runId,inputDigest,registryDigest,JSON.stringify(binding),jti,expiresAt,JSON.stringify(expectedConditions)]);
   const value=asJson(result?.rows?.[0]?.result);
   return value&&typeof value==='object'?value:{ok:false,reason:'CONSUME_RESULT_INVALID'};
  },
 };
}
