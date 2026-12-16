import contact from "@/content/site/contact.json";

// Older deployments had the company inbox configured here. Only the website
// address can receive the visitor's message, even during that migration.
export function websiteRecipient(configured?: string) {
  return configured === contact.website || configured === contact.companies ? contact.website : undefined;
}

export type ContactInput={name:string;email:string;subject:string;message:string;sourcePage:string;website?:string;startedAt?:number};
export type ContactField="name"|"email"|"subject"|"message"|"sourcePage";
export type ContactFieldErrors=Partial<Record<ContactField,string>>;
export type Mail={from:string;to:string[];replyTo?:string;subject:string;html:string;text:string};
export type MailClient={send(message:Mail):Promise<{id?:string}>};
type MailFailure={category?:"authentication"|"sender_domain"|"validation"|"rate_limit"|"provider"};

const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean=(value:unknown)=>String(value??"").trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
const escape=(value:string)=>value.replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]!));

export function validateContact(raw:Record<string,unknown>){
  const input:ContactInput={name:clean(raw.name),email:clean(raw.email).toLowerCase(),subject:clean(raw.subject),message:clean(raw.message),sourcePage:clean(raw.sourcePage)||"/contact",website:clean(raw.website),startedAt:Number(raw.startedAt)||0};
  const fieldErrors:ContactFieldErrors={};
  if(input.name.length<2)fieldErrors.name="Enter at least 2 characters.";else if(input.name.length>100)fieldErrors.name="Enter no more than 100 characters.";
  if(!input.email)fieldErrors.email="Enter your email address.";else if(input.email.length>254)fieldErrors.email="Enter no more than 254 characters.";else if(!emailPattern.test(input.email))fieldErrors.email="Enter a valid email address.";
  if(input.subject.length<2)fieldErrors.subject="Enter at least 2 characters.";else if(input.subject.length>160)fieldErrors.subject="Enter no more than 160 characters.";
  if(input.message.length<10)fieldErrors.message="Enter at least 10 characters.";else if(input.message.length>5000)fieldErrors.message="Enter no more than 5000 characters.";
  if(input.sourcePage.length>200)fieldErrors.sourcePage="Invalid source page.";
  const spam=Boolean(input.website);
  return {input,fieldErrors,errors:Object.keys(fieldErrors) as ContactField[],spam};
}

const shell=(preheader:string,content:string)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sinda Khenine</title></head><body style="margin:0;padding:0;background:#ebe5da;color:#20211f;font-family:Arial,Helvetica,sans-serif"><div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escape(preheader)}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;background:#ebe5da"><tr><td align="center" style="padding:32px 14px"><table role="presentation" width="620" cellpadding="0" cellspacing="0" style="width:100%;max-width:620px;background:#fffaf0;border:1px solid #c5b7a4;border-collapse:separate"><tr><td style="height:6px;background:#a65f43;font-size:0;line-height:0">&nbsp;</td></tr><tr><td style="background:#20211f;padding:24px 32px"><p style="margin:0;color:#fffaf0;font-family:Georgia,'Times New Roman',serif;font-size:23px;line-height:1.2">Sinda Khenine</p><p style="margin:7px 0 0;color:#d8cabb;font-size:11px;line-height:1.4;letter-spacing:1.5px;text-transform:uppercase">Data and AI Engineer&nbsp;&nbsp;•&nbsp;&nbsp;Founder&nbsp;&nbsp;•&nbsp;&nbsp;Author</p></td></tr><tr><td style="padding:38px 32px 34px">${content}</td></tr><tr><td style="padding:23px 32px;border-top:1px solid #c5b7a4;background:#f3eee3"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="color:#596359;font-size:13px;line-height:1.6"><strong style="color:#20211f">Sinda Khenine</strong><br><a href="mailto:${contact.website}" style="color:#a65f43;text-decoration:none">${contact.website}</a></td><td align="right" style="color:#596359;font-size:12px;line-height:1.5"><a href="https://sindakhenine.com" style="color:#20211f;text-decoration:none">sindakhenine.com</a></td></tr></table></td></tr></table></td></tr></table></body></html>`;
const row=(label:string,value:string)=>`<tr><td style="width:100px;padding:8px 12px 8px 0;border-bottom:1px solid #ded5c8;color:#776e63;font-size:12px;line-height:1.45;text-transform:uppercase;letter-spacing:.7px;vertical-align:top">${label}</td><td style="padding:8px 0;border-bottom:1px solid #ded5c8;color:#20211f;font-size:14px;line-height:1.5;vertical-align:top">${value}</td></tr>`;
export function contactMessages(input:ContactInput,from:string,to:string,submittedAt:string){const details=`Name: ${input.name}\nEmail: ${input.email}\nSubject: ${input.subject}\nSubmitted: ${submittedAt}\nSource: ${input.sourcePage}\n\n${input.message}`;return {notification:{from,to:[to],replyTo:input.email,subject:`Website inquiry from ${input.name}: ${input.subject}`,text:details,html:shell(`New website inquiry from ${input.name}.`,`<p style="margin:0 0 12px;color:#a65f43;font-size:11px;font-weight:700;line-height:1.4;letter-spacing:1.4px;text-transform:uppercase">New website inquiry</p><h1 style="margin:0 0 24px;color:#20211f;font-family:Georgia,'Times New Roman',serif;font-size:34px;font-weight:400;line-height:1.15">A new message has arrived.</h1><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 26px;border-collapse:collapse">${row("Name",escape(input.name))}${row("Email",`<a href="mailto:${escape(input.email)}" style="color:#a65f43;text-decoration:none">${escape(input.email)}</a>`)}${row("Subject",escape(input.subject))}${row("Submitted",escape(submittedAt))}${row("Source",escape(input.sourcePage))}</table><div style="padding:22px 24px;border-left:4px solid #a65f43;background:#f3eee3;color:#20211f;font-size:15px;line-height:1.7;white-space:pre-wrap">${escape(input.message)}</div><p style="margin:24px 0 0;color:#596359;font-size:12px;line-height:1.6">Replying to this email will reply directly to the sender.</p>`)},confirmation:{from,to:[input.email],replyTo:contact.website,subject:"Your message reached Sinda Khenine",text:`Hello ${input.name},\n\nThank you for getting in touch. Your message has been received. I will review it and reply directly to the email address you provided.\n\nSubject: ${input.subject}\n\nSinda Khenine\n${contact.website}`,html:shell("Your message has been received.",`<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 22px"><tr><td style="padding:7px 11px;border:1px solid #a65f43;color:#a65f43;font-size:10px;font-weight:700;letter-spacing:1.3px;text-transform:uppercase">Message received</td></tr></table><h1 style="margin:0 0 18px;color:#20211f;font-family:Georgia,'Times New Roman',serif;font-size:36px;font-weight:400;line-height:1.15">Thank you, ${escape(input.name)}.</h1><p style="margin:0 0 24px;color:#454943;font-size:16px;line-height:1.7">Thank you for getting in touch. Your message has been received. I will review it and reply directly to the email address you provided.</p><div style="padding:18px 20px;border-left:4px solid #a65f43;background:#f3eee3"><p style="margin:0 0 6px;color:#776e63;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase">Your subject</p><p style="margin:0;color:#20211f;font-family:Georgia,'Times New Roman',serif;font-size:19px;line-height:1.4">${escape(input.subject)}</p></div><p style="margin:27px 0 0;color:#596359;font-size:13px;line-height:1.6">This confirmation was sent automatically from sindakhenine.com.</p>`)}};}

export async function submitContact(raw:Record<string,unknown>,client:MailClient,env:Record<string,string|undefined>){
  const {input,errors,fieldErrors,spam}=validateContact(raw);
  if(spam)return {ok:true,status:200,code:"spam" as const,resendEmailId:null,fieldErrors:{}};
  if(errors.length)return {ok:false,status:400,code:"invalid" as const,resendEmailId:null,fieldErrors};
  const from=env.RESEND_FROM_EMAIL,to=websiteRecipient(env.CONTACT_TO_EMAIL);
  if(!from||!to)return {ok:false,status:503,code:"unavailable" as const,resendEmailId:null,fieldErrors:{}};
  const sender=from.includes("<")?from:`Sinda Khenine <${from}>`;
  const messages=contactMessages(input,sender,to,new Date().toISOString());
  let notification:{id?:string};
  try{notification=await client.send(messages.notification)}catch(error){return {ok:false,status:502,code:"send_failed" as const,resendErrorCategory:(error as MailFailure).category??"provider",resendEmailId:null,fieldErrors:{}}}
  try{await client.send(messages.confirmation)}catch(error){return {ok:false,status:502,code:"confirmation_failed" as const,resendErrorCategory:(error as MailFailure).category??"provider",resendEmailId:notification.id??null,fieldErrors:{}}}
  return {ok:true,status:200,code:"sent" as const,resendEmailId:notification.id??null,fieldErrors:{}};
}
