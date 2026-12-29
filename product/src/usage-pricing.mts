import type {DatabaseSync} from 'node:sqlite';
import {getUsageObservation} from './usage-observations.mjs';
export interface PriceQuote {version:string;provider:string;model:string;currency:string;validFrom:string;validUntil:string;inputPerMillion:number;cacheReadPerMillion:number;cacheWritePerMillion:number;outputPerMillion:number;billingBasis:'API_TOKEN';}
/** User-supplied illustrative rate, never an invoice or a subscription cost. */
export function estimateUsageCost(db:DatabaseSync,id:string,price:PriceQuote) {
 const row=getUsageObservation(db,id);if(!row)throw new Error('Kullanım kaydı bulunamadı');
 if(!price||!price.version||!price.provider||!price.model||! /^[A-Z]{3}$/.test(price.currency)||price.billingBasis!=='API_TOKEN'||!Number.isFinite(Date.parse(price.validFrom))||!Number.isFinite(Date.parse(price.validUntil))||Date.parse(price.validFrom)>=Date.parse(price.validUntil)||[price.inputPerMillion,price.cacheReadPerMillion,price.cacheWritePerMillion,price.outputPerMillion].some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0))throw new Error('Geçerli sürümlü fiyat ve para birimi gerekli');
 const date=Date.parse(row.recorded_at);
 if(price.provider!==row.provider||price.model!==row.model||date<Date.parse(price.validFrom)||date>=Date.parse(price.validUntil))return {value:null,currency:price.currency,reason:'PRICE_SCOPE_OR_DATE_MISMATCH',billingVerified:false} as const;
 if(row.granularity!=='per_model_call'||row.input_tokens===null||row.output_tokens===null||row.cache_read===null||row.cache_write===null)return {value:null,currency:price.currency,reason:'USAGE_CLASSIFICATION_INCOMPLETE',billingVerified:false} as const;
 const uncached=row.input_tokens-row.cache_read-row.cache_write;if(uncached<0)throw new Error('Cache bileşenleri input toplamını aşamaz');
 const value=(uncached*price.inputPerMillion+row.cache_read*price.cacheReadPerMillion+row.cache_write*price.cacheWritePerMillion+row.output_tokens*price.outputPerMillion)/1_000_000;
 if(!Number.isFinite(value))throw new Error('Fiyat hesabı sayı aralığı dışında');
 return {value,currency:price.currency,rateVersion:price.version,source:'USER_SUPPLIED_ESTIMATE',billingVerified:false} as const;
}
