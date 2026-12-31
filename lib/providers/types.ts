export type PayRequest={serviceCode:string;identifier:string;amount:number;idempotencyKey:string};
export type PayResult={ok:boolean;providerRef:string;status:"SUCCESS"|"PENDING"|"FAILED";message:string};
export interface PaymentProvider{ name:string; pay(req:PayRequest):Promise<PayResult>; }
