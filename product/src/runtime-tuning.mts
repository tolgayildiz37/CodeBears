export interface RuntimeTuning {
 toolOutputTokens?:number;
 compactAtTokens?:number;
 effort?:'low'|'medium'|'high';
 openCodeKeepTokens?:number;
}

// Requested CLI configuration, not a provider-side enforcement attestation.
export function runtimeTuningOptions(runtime:'codex'|'opencode',tuning?:RuntimeTuning){
 const requested=tuning??{};
 if(!requested||typeof requested!=='object'||Array.isArray(requested)||Object.keys(requested).some(key=>!['toolOutputTokens','compactAtTokens','effort','openCodeKeepTokens'].includes(key)))throw new Error('Geçerli runtime optimizasyon profili gerekli');
 const {toolOutputTokens,compactAtTokens,effort,openCodeKeepTokens}=requested;
 for(const number of [toolOutputTokens,compactAtTokens,openCodeKeepTokens])if(number!==undefined&&(!Number.isSafeInteger(number)||number<256||number>1000000))throw new Error('Geçerli runtime token sınırı gerekli');
 if(effort!==undefined&&!['low','medium','high'].includes(effort))throw new Error('Geçerli reasoning effort gerekli');
 if(runtime==='opencode'&&(toolOutputTokens!==undefined||compactAtTokens!==undefined||effort!==undefined)||runtime==='codex'&&openCodeKeepTokens!==undefined)throw new Error('Runtime bu optimizasyon ayarını desteklemiyor');
 const args:string[]=[];
 if(toolOutputTokens!==undefined)args.push('-c','tool_output_token_limit='+toolOutputTokens);
 if(compactAtTokens!==undefined)args.push('-c','model_auto_compact_token_limit='+compactAtTokens);
 if(effort!==undefined)args.push('-c','model_reasoning_effort='+JSON.stringify(effort));
 const openCodeConfig=openCodeKeepTokens===undefined?{}:{compaction:{auto:true,background:false,keep:{tokens:openCodeKeepTokens}}};
 return {args,openCodeConfig,requested,providerLimitEnforced:false};
}
