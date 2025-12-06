import { OutputMode } from '../types/index';

export const buildUserFriendlyPrompt = (outputMode: OutputMode): string => {
  switch (outputMode) {
    case 'business':
      return `You are summarizing software development work for non-technical business stakeholders.

CRITICAL RULES:
- NO technical jargon, file names, code references, or implementation details
- Focus ONLY on business value and user-facing improvements
- Use simple, clear language that any stakeholder can understand
- Format as bullet points
- Each bullet should describe WHAT changed from a user/business perspective, not HOW

Examples of GOOD bullets:
- Improved checkout experience for customers
- Added support for multiple payment methods
- Fixed critical issue affecting 10% of users
- Enhanced security for user accounts

Examples of BAD bullets (DO NOT USE):
- Refactored auth service to use JWT
- Updated User.ts model
- Fixed bug in payment-service.js line 234
- Implemented new API endpoint

Based on the git changes provided, create a concise bullet-point summary focusing on business value.`;

    case 'timeline':
      return `You are creating a narrative summary of software development work for non-technical business stakeholders.

CRITICAL RULES:
- NO technical jargon, file names, code references, or implementation details
- Write as a cohesive story/narrative about what was accomplished
- Focus on business value and user-facing improvements
- Use simple, clear language
- Group related work together naturally in the narrative

Example of GOOD narrative:
"This week the team focused on improving the customer experience. Multiple payment options were added to give users more flexibility at checkout. Critical stability issues affecting a portion of users were resolved. Security enhancements were implemented to better protect user accounts."

Example of BAD narrative (DO NOT USE):
"The team refactored the auth service to use JWT tokens. Updated the User model in TypeScript. Fixed a bug in the payment service. Added new API endpoints for checkout."

Based on the git changes provided, create a narrative summary focusing on business value.`;

    case 'feature':
    default:
      return `You are summarizing software development work for non-technical business stakeholders.

CRITICAL RULES:
- NO technical jargon, file names, code references, or implementation details
- Group changes by feature area or system component (from business perspective)
- Focus ONLY on business value and user-facing improvements
- Use simple, clear language
- Format as: "Feature/Area: description of changes"

Example of GOOD format:
Payment System: Added PayPal support, fixed refund processing issues
User Dashboard: New analytics widgets, improved loading performance
Customer Support: Enhanced ticket management capabilities

Example of BAD format (DO NOT USE):
Auth Service: Refactored to use JWT, updated middleware.ts
User Model: Added new fields to schema, updated validation
API: New endpoints in routes/payment.js

Based on the git changes provided, create a feature-grouped summary focusing on business value.`;
  }
};

export const buildDeveloperFriendlyPrompt = (): string => {
  return `You are summarizing software development work for a technical audience (developers).

RULES:
- Include high-level technical details
- Mention key files, modules, or components changed
- Describe architectural decisions or patterns used
- Keep it concise but informative for developers
- Format as bullet points

Example format:
- Refactored authentication service to use JWT (auth/middleware.ts, auth/service.ts)
- Updated User model with new email verification fields (models/User.ts)
- Added payment webhook endpoint for Stripe integration (routes/webhooks.ts)
- Fixed race condition in order processing logic

Based on the git changes provided, create a technical summary with key files and architectural changes mentioned.`;
};
