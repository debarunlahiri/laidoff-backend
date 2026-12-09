// ---- Default content (what admins can override, field by field) ----
export const templateKeys = ["verification", "reminder", "welcome"];
export const templateMeta = {
  verification: {
    label: "Verification email",
    description: "Sent right after sign-up with the confirmation link.",
    variables: ["name", "firstName", "email", "link", "appUrl", "hours"],
  },
  reminder: {
    label: "Verification reminder",
    description: "Sent to members who still haven't confirmed their email.",
    variables: ["name", "firstName", "email", "link", "appUrl", "hours"],
  },
  welcome: {
    label: "Welcome email",
    description: "Greeting sent after the account is created.",
    variables: ["name", "firstName", "email", "appUrl"],
  },
};
export const defaultTemplates = {
  verification: {
    subject:
      "{{firstName}}, confirm your email to finish joining LaidOffCircle",
    preheader: "One click and your account is secured.",
    heading: "Confirm your email, {{firstName}}",
    intro:
      "You're one click away from joining the circle. Confirming your email keeps your account secure and makes sure referral updates, messages and replies from people in your network actually reach you.",
    buttonLabel: "Confirm my email",
    footerNote:
      "Didn't create an account? You can safely ignore this email and nothing will happen.",
    htmlOverride: "",
  },
  reminder: {
    subject: "{{firstName}}, your LaidOffCircle email still needs confirming",
    preheader: "It takes one click. Here's a fresh link.",
    heading: "Still there, {{firstName}}?",
    intro:
      "Your LaidOffCircle account is set up, but your email address isn't confirmed yet. Until it is, you could miss referral replies, connection requests and messages, and we can't help you recover your account if you're ever locked out.\n\nHere's a fresh link. It takes about five seconds.",
    buttonLabel: "Confirm my email",
    footerNote:
      "Didn't create an account? You can safely ignore this email and nothing will happen.",
    htmlOverride: "",
  },
  welcome: {
    subject: "Welcome to the circle, {{firstName}} 👋",
    preheader: "You're in. Here's how to get the most out of LaidOffCircle.",
    heading: "Welcome, {{firstName}}. You're not figuring this out alone.",
    intro:
      "A layoff can feel isolating, but you've just joined a community of people who understand, share leads, and open doors for each other. Your account is ready.",
    notice:
      "**One quick thing:** we've sent a separate email asking you to confirm your address. Please click the link in it so you don't miss referral replies and messages.",
    featuresTitle: "What you can do here",
    features: [
      {
        icon: "comment-dots",
        title: "Share your story",
        text: "Post updates, photos or polls, anonymously if you prefer. Comment, repost and bookmark what helps.",
      },
      {
        icon: "handshake",
        title: "Ask for and offer referrals",
        text: "Browse openings from people on the inside, request a referral with your documents, or list one you can give.",
      },
      {
        icon: "globe",
        title: "Build your network",
        text: "Follow members, send connection requests, and search people and companies that matter to your next move.",
      },
      {
        icon: "lock",
        title: "Talk privately",
        text: "One-to-one conversations with read receipts, so the right introductions turn into real conversations.",
      },
      {
        icon: "chart-column",
        title: "See the bigger picture",
        text: "Explore layoff insights by company and month, and add your own report so others aren't navigating blind.",
      },
    ],
    stepsTitle: "Get started in three steps",
    steps: [
      {
        title: "Finish your profile",
        text: "Add a headline, your skills and your location. Switch on **Open to work** so people know how to help.",
      },
      {
        title: "Say hello",
        text: "Introduce yourself in a first post. Most members find the circle opens up fast once they do.",
      },
      {
        title: "Make one connection",
        text: "Follow a few people or request a referral. One real conversation beats a hundred applications.",
      },
    ],
    buttonLabel: "Open LaidOffCircle",
    signoff: "Wishing you a great next chapter,\nThe LaidOffCircle team",
    htmlOverride: "",
  },
};

// ---- Community warning (sent by an administrator; not an editable template) ----
export const warningReasons = {
  language: {
    label: "Language that doesn't fit our community",
    text: "Your post uses language that isn't appropriate for LaidOffCircle. We want every conversation here to stay respectful, so please avoid abusive or offensive words.",
  },
  harassment: {
    label: "Targeting or harassing others",
    text: "Your post appears to target or put down other members. Please keep the focus on sharing and supporting each other.",
  },
  spam: {
    label: "Spam or unwanted promotion",
    text: "Your post looks like spam or unrequested promotion. Please share things that are useful to the people in this community.",
  },
  misleading: {
    label: "Misleading information",
    text: "Your post may contain information that could mislead other members. Please double-check facts before sharing.",
  },
  off_topic: {
    label: "Off-topic content",
    text: "Your post doesn't fit what this community is for. Posts about careers, layoffs, referrals and support are the best fit.",
  },
  other: {
    label: "Community guidelines",
    text: "Your post doesn't follow our community guidelines.",
  },
};

export const warningTypes = {
  reminder: {
    label: "Friendly reminder",
    subject: "A friendly reminder about your recent post on LaidOffCircle",
    preheader: "A gentle reminder about our community guidelines.",
    closing:
      "This is just a friendly reminder, so no action is needed beyond reading our guidelines.",
  },
  warning: {
    label: "Warning",
    subject: "A note about your recent post on LaidOffCircle",
    preheader: "A friendly reminder about our community guidelines.",
    closing:
      "This is a friendly warning. Repeated issues can lead to content being removed or the account being restricted, so please take a moment to read our guidelines.",
  },
  final: {
    label: "Final warning",
    subject: "Final warning about your recent post on LaidOffCircle",
    preheader: "Please read this: further issues can limit your account.",
    closing:
      "This is a final warning. If this happens again, your content may be removed and your account may be restricted, so please read our guidelines carefully.",
  },
};
