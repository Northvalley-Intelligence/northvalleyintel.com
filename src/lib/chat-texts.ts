/**
 * The two fixed answers of the website chat. They live apart from
 * workflow-chat.ts so that the chat window can show them without the system
 * prompt and its canary word ending up in the browser bundle.
 */
import { siteConfig } from "./site";

const reach = `write to ${siteConfig.email} or call ${siteConfig.phone}`;

export const FALLBACK_REPLY = `I can't give you a good answer right now. Leave your name and an email address or phone number here, or ${reach}, and the founder will get back to you.`;

export const SESSION_LIMIT_REPLY = `This chat has reached its limit. Leave a contact and the founder will reply. You can also ${reach}.`;
