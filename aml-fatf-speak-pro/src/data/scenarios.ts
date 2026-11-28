import type { Scenario } from "./types";

export const SCENARIOS: Scenario[] = [
  {
    id: "correspondent-cdd",
    title: "Correspondent Banking CDD Call",
    subtitle: "Periodic KYC review by a correspondent bank",
    recs: ["R.13", "R.10", "R.12", "R.16", "R.20", "R.21"],
    yourRole: "Head of Compliance at a mid-sized respondent bank holding a USD correspondent account.",
    counterpart: { name: "Sarah Mitchell", title: "Senior KYC Officer, Correspondent Banking", org: "Northbridge Bank (fictional)", initials: "SM" },
    brief: "Northbridge is re-assessing your relationship. Demonstrate robust controls so the account is not de-risked.",
    turns: [
      {
        standard: "Thanks for joining. As part of our periodic review, could you describe your customer base and main business lines?",
        strict: "Let's be efficient. Describe your customer base, business lines, and which segments you rate as high risk.",
        probe: "That's rather general. Which customer segments do you consider high risk, and why?",
        concepts: [
          { id: "segments", label: "Customer segments described", rec: "R.10", keywords: ["retail", "corporate", "sme", "smes", "customer base", "segment", "segments", "private banking"], rationale: "The correspondent needs to understand the nature of the respondent's business (R.13 a)." },
          { id: "rba", label: "Risk-based approach / risk rating", rec: "R.1", keywords: ["risk-based", "risk based", "risk assessment", "risk rating", "high-risk", "high risk", "risk appetite"], rationale: "R.1 requires measures commensurate with assessed risks — name your risk categories." },
        ],
        hint: { terms: ["customer risk profile", "risk appetite", "high-risk segments"], starter: "Our customer base consists primarily of … We apply a risk-based approach, and we classify …" },
      },
      {
        standard: "How do you identify and verify your customers, including the beneficial owners of corporate clients?",
        strict: "Walk me through your CDD. Specifically: how do you verify beneficial owners, and at what ownership threshold?",
        probe: "You haven't mentioned beneficial ownership. What threshold do you apply and how do you verify it?",
        concepts: [
          { id: "verify", label: "Identification & verification from reliable sources", rec: "R.10", keywords: ["verify", "verification", "identify", "identification", "reliable", "independent source", "documents", "due diligence", "cdd"], rationale: "R.10: verify identity using reliable, independent source documents, data or information." },
          { id: "ubo", label: "Beneficial ownership & threshold", rec: "R.24", keywords: ["beneficial owner", "beneficial owners", "beneficial ownership", "ubo", "ubos", "25 percent", "25%", "ownership structure", "natural person"], rationale: "R.10/R.24: identify the natural persons who ultimately own or control the customer (commonly ≥25%)." },
          { id: "monitoring", label: "Ongoing monitoring", rec: "R.10", keywords: ["ongoing monitoring", "monitor", "monitoring", "periodic review", "refresh"], rationale: "CDD is continuous: ongoing monitoring and periodic refresh are part of R.10." },
        ],
        hint: { terms: ["verify identity", "reliable independent sources", "ultimate beneficial owner", "ongoing monitoring"], starter: "At onboarding we identify and verify … For legal entities we identify every natural person who …" },
      },
      {
        standard: "Do you have politically exposed persons among your clients? How do you handle them?",
        strict: "How many PEP relationships do you have, who approves them, and how do you establish source of wealth?",
        probe: "Who signs off on a PEP relationship at your bank, and what about source of wealth?",
        concepts: [
          { id: "pep-screen", label: "PEP identification / screening", rec: "R.12", keywords: ["pep", "peps", "politically exposed", "screening", "screen"], rationale: "R.12: have risk-management systems to determine whether a customer or BO is a PEP." },
          { id: "senior", label: "Senior management approval & EDD", rec: "R.12", keywords: ["senior management", "approval", "approve", "enhanced due diligence", "edd", "enhanced"], rationale: "R.12 requires senior management approval to establish or continue PEP relationships, plus enhanced monitoring." },
          { id: "sow", label: "Source of wealth / funds", rec: "R.12", keywords: ["source of wealth", "source of funds"], rationale: "R.12: take reasonable measures to establish source of wealth and source of funds." },
        ],
        hint: { terms: ["PEP screening", "senior management approval", "source of wealth", "enhanced ongoing monitoring"], starter: "All PEP relationships are subject to enhanced due diligence, which includes …" },
      },
      {
        standard: "Our main concern is nested relationships. Do other banks route payments through your account with us?",
        strict: "We've seen payments from third-party banks in your flows. Are you offering nested or downstream services? Yes or no, then explain.",
        probe: "That doesn't answer my question. Do you provide downstream correspondent services, and do you deal with shell banks?",
        concepts: [
          { id: "nested", label: "Nested / downstream relationships addressed", rec: "R.13", keywords: ["nested", "downstream", "payable-through", "payable through", "do not allow", "prohibit", "prohibited", "not permitted"], rationale: "R.13: correspondents must understand and control nested (downstream) and payable-through activity." },
          { id: "shell", label: "Shell bank prohibition", rec: "R.13", keywords: ["shell bank", "shell banks"], rationale: "R.13 prohibits relationships with shell banks and with respondents that allow their accounts to be used by shell banks." },
          { id: "wire", label: "Originator / beneficiary information", rec: "R.16", keywords: ["originator", "beneficiary information", "wire transfer", "wire transfers", "swift", "payment message", "travel rule"], rationale: "R.16: complete originator and beneficiary information must travel with the payment." },
        ],
        hint: { terms: ["nested relationships", "shell banks", "originator and beneficiary information"], starter: "We do not provide downstream correspondent services. Furthermore, our policy prohibits …" },
      },
      {
        standard: "Finally, walk me through what happens when a transaction looks suspicious.",
        strict: "Last question. A payment hits an alert at 5 pm on Friday. Walk me through exactly what happens, step by step.",
        probe: "Who files the report, with whom, and what stops staff from alerting the customer?",
        concepts: [
          { id: "escalate", label: "Internal escalation (MLRO)", rec: "R.18", keywords: ["mlro", "escalate", "escalation", "compliance officer", "investigation", "investigate", "analyst"], rationale: "R.18: a designated compliance officer at management level must handle escalations." },
          { id: "str", label: "STR filed with the FIU", rec: "R.20", keywords: ["suspicious transaction report", "suspicious activity report", "str", "sar", "fiu", "financial intelligence unit", "file a report"], rationale: "R.20: report promptly to the FIU when you suspect proceeds of crime or TF." },
          { id: "tipoff", label: "Tipping-off prohibition", rec: "R.21", keywords: ["tipping off", "tipping-off", "tip off", "confidential", "confidentiality", "not inform"], rationale: "R.21: disclosing that an STR is being filed is prohibited." },
        ],
        hint: { terms: ["escalate to the MLRO", "file an STR with the FIU", "tipping-off"], starter: "The alert is reviewed by an analyst and, if the suspicion is confirmed, escalated to …" },
      },
    ],
    closing: {
      standard: "Thank you, that's very helpful. We'll complete our review and come back to you with any follow-up questions.",
      strict: "Noted. I'll document your answers; expect a written request for evidence on the points that were weak.",
    },
  },
  {
    id: "regulator-risk-assessment",
    title: "Defending Risk Assessment to Regulator",
    subtitle: "On-site AML inspection by the central bank",
    recs: ["R.1", "R.11", "R.18", "R.19", "R.15"],
    yourRole: "Chief Compliance Officer of a licensed payment institution.",
    counterpart: { name: "David Chen", title: "Lead Inspector, AML/CFT Supervision", org: "National Supervisory Authority (fictional)", initials: "DC" },
    brief: "The inspector is challenging your enterprise-wide risk assessment (EWRA) and recent alert handling. Defend your methodology and propose remediation.",
    turns: [
      {
        standard: "Let's start with your enterprise-wide risk assessment. What methodology did you use?",
        strict: "Your EWRA is twelve pages long. Convince me it's a real methodology and not a template.",
        probe: "You haven't explained how you distinguish inherent from residual risk. Please do.",
        concepts: [
          { id: "inh-res", label: "Inherent vs residual risk", rec: "R.1", keywords: ["inherent risk", "residual risk", "inherent", "residual", "control effectiveness"], rationale: "R.1 methodology: assess inherent risk, then the effectiveness of controls, to derive residual risk." },
          { id: "factors", label: "Risk factors: customer, product, geography, channel", rec: "R.1", keywords: ["customer risk", "customers", "products", "product", "geographic", "geography", "countries", "jurisdictions", "delivery channel", "channels", "channel"], rationale: "R.1 / INR.1: consider customer, country/geographic, product/service and delivery channel risk." },
        ],
        hint: { terms: ["inherent risk", "control effectiveness", "residual risk", "risk factors"], starter: "Our methodology first assesses inherent risk across four factors: … We then evaluate …" },
      },
      {
        standard: "Your assessment rates cross-border transfers as medium risk. Can you justify that?",
        strict: "Cross-border transfers are 40% of your volume, many to grey-listed countries, yet rated 'medium'. That looks indefensible.",
        probe: "What data supports that rating, and how do you treat high-risk jurisdictions?",
        concepts: [
          { id: "data", label: "Evidence / data-driven justification", rec: "R.1", keywords: ["data", "statistics", "volume", "volumes", "evidence", "analysis", "metrics"], rationale: "Risk ratings must be evidence-based and documented (R.1)." },
          { id: "controls", label: "Mitigating controls", rec: "R.1", keywords: ["mitigating", "mitigation", "mitigate", "controls", "limits", "thresholds"], rationale: "A medium residual rating is defensible only if mitigating controls are described and tested." },
          { id: "r19", label: "High-risk jurisdictions / EDD", rec: "R.19", keywords: ["high-risk jurisdictions", "high risk jurisdictions", "high-risk countries", "grey list", "grey-listed", "black list", "enhanced due diligence", "edd"], rationale: "R.19: enhanced due diligence for business with countries called for by the FATF." },
        ],
        hint: { terms: ["residual risk", "mitigating controls", "high-risk jurisdictions", "enhanced due diligence"], starter: "The inherent risk is indeed high; however, the residual risk is medium because …" },
      },
      {
        standard: "How do you keep the risk assessment up to date?",
        strict: "When was the EWRA last approved, by whom, and what would trigger an update before the next cycle?",
        probe: "Who approves it, and what events would trigger an ad hoc update?",
        concepts: [
          { id: "review", label: "Periodic review cycle", rec: "R.1", keywords: ["annual", "annually", "periodic", "every year", "review", "updated", "update"], rationale: "R.1: keep assessments up to date." },
          { id: "triggers", label: "Trigger events (new products / technologies)", rec: "R.15", keywords: ["new product", "new products", "new technology", "new technologies", "trigger", "triggers", "event", "events", "launch"], rationale: "R.15: assess risks before launching new products, practices or technologies." },
          { id: "board", label: "Board / senior management approval", rec: "R.18", keywords: ["board", "senior management", "approved", "approval", "management board"], rationale: "Governance: the EWRA should be approved at senior level and drive the AML programme (R.18)." },
        ],
        hint: { terms: ["annual review", "trigger events", "board approval"], starter: "The EWRA is reviewed at least annually and approved by … In addition, an ad hoc update is triggered when …" },
      },
      {
        standard: "We found twelve alerts closed without a documented rationale. Can you explain?",
        strict: "Twelve alerts closed with no rationale. That's a systemic failure, isn't it?",
        probe: "Are you acknowledging the finding? What is the root cause and the fix?",
        concepts: [
          { id: "ack", label: "Acknowledgement & remediation plan", rec: "R.18", keywords: ["acknowledge", "we accept", "remediation", "action plan", "root cause", "corrective", "lookback", "look-back"], rationale: "Credible responses acknowledge the gap, identify the root cause and present remediation." },
          { id: "records", label: "Record keeping / audit trail", rec: "R.11", keywords: ["record", "records", "documentation", "documented", "audit trail", "five years", "5 years"], rationale: "R.11: records must be sufficient to reconstruct decisions and transactions, kept ≥5 years." },
          { id: "training", label: "Staff training", rec: "R.18", keywords: ["training", "train", "staff", "quality assurance", "four-eyes", "four eyes"], rationale: "R.18: ongoing employee training and QA are part of internal controls." },
        ],
        hint: { terms: ["root cause analysis", "look-back review", "audit trail", "quality assurance"], starter: "We acknowledge the finding. Our root cause analysis shows … To remediate, we will …" },
      },
      {
        standard: "Why shouldn't we impose a sanction in this case?",
        strict: "Give me one reason not to fine you.",
        probe: "Commitments are easy. What timeline, and who will independently verify it?",
        concepts: [
          { id: "proportion", label: "Proportionality argument", rec: "R.1", keywords: ["proportionate", "proportionality", "isolated", "limited impact", "no evidence"], rationale: "Supervisory measures should be proportionate — argue the scope and impact factually." },
          { id: "timeline", label: "Concrete timeline", rec: "R.18", keywords: ["timeline", "deadline", "weeks", "months", "by the end of", "within", "days"], rationale: "Remediation must be time-bound to be credible." },
          { id: "audit", label: "Independent testing", rec: "R.18", keywords: ["independent audit", "internal audit", "independent testing", "external auditor", "assurance", "validation"], rationale: "R.18: an independent audit function tests the AML/CFT system." },
        ],
        hint: { terms: ["proportionate", "time-bound remediation", "independent validation"], starter: "We believe a sanction would not be proportionate because … We commit to … within …" },
      },
    ],
    closing: {
      standard: "Thank you. We'll reflect your remediation plan in our report and follow up in three months.",
      strict: "Your answers are on record. The final report will set binding deadlines; failure to meet them will escalate the matter.",
    },
  },
  {
    id: "vasp-travel-rule",
    title: "Crypto VASP Travel Rule & UBO Check",
    subtitle: "Onboarding an institutional client at a crypto exchange",
    recs: ["R.15", "R.16", "R.10", "R.25", "R.12"],
    yourRole: "AML Officer at a licensed virtual asset service provider (VASP).",
    counterpart: { name: "Marco Silva", title: "Managing Director", org: "Lumen Trading Ltd (fictional prospect)", initials: "MS" },
    brief: "A prospective institutional client is pushing for fast onboarding. Collect what CDD requires, apply the Travel Rule and identify red flags — politely but firmly.",
    turns: [
      {
        standard: "Hi! We'd like to open an institutional account and start trading this week. What do you need from us?",
        strict: "We're moving 5 million next week. Other exchanges onboard us in a day. What's the minimum you need?",
        probe: "So you just need our certificate of incorporation, right? Nothing else?",
        concepts: [
          { id: "docs", label: "Corporate CDD documents", rec: "R.10", keywords: ["certificate of incorporation", "incorporation", "registry", "register", "articles", "documents", "directors", "due diligence", "verify"], rationale: "R.10: identify and verify the legal person — name, legal form, proof of existence, powers, directors." },
          { id: "ubo", label: "Ownership structure / UBO", rec: "R.24", keywords: ["beneficial owner", "beneficial owners", "ubo", "ubos", "ownership structure", "shareholders", "shareholder", "ownership"], rationale: "R.10/R.24: understand ownership and control structure and identify UBOs." },
          { id: "purpose", label: "Purpose & expected activity / source of funds", rec: "R.10", keywords: ["purpose", "nature of business", "expected activity", "source of funds", "expected volume", "business model"], rationale: "R.10: understand the purpose and intended nature of the business relationship." },
        ],
        hint: { terms: ["certificate of incorporation", "ownership structure", "ultimate beneficial owners", "purpose of the relationship"], starter: "To complete our due diligence, we will need … as well as a full ownership structure chart …" },
      },
      {
        standard: "Our ownership is held through a trust in another jurisdiction. Is that a problem?",
        strict: "The shares are held by a discretionary trust. The trustee doesn't disclose beneficiaries — that's standard, right?",
        probe: "Why would you need details about the trust itself?",
        concepts: [
          { id: "trust", label: "Trust parties: settlor, trustee, beneficiaries", rec: "R.25", keywords: ["settlor", "trustee", "trustees", "beneficiaries", "protector", "trust deed"], rationale: "R.25/R.10: for trusts, identify settlor, trustee(s), protector, beneficiaries and any person exercising effective control." },
          { id: "lookthrough", label: "Look-through to natural persons", rec: "R.24", keywords: ["look through", "look-through", "natural person", "natural persons", "ultimate", "effective control", "control"], rationale: "CDD must reach the natural persons who ultimately own or control — structures cannot stop the look-through." },
        ],
        hint: { terms: ["settlor", "trustee", "beneficiaries", "effective control"], starter: "A trust structure is not a problem in itself; however, we need to identify the settlor, …" },
      },
      {
        standard: "We'll send funds to wallets at other exchanges. Do you need anything for that?",
        strict: "Transfers to other exchanges are just blockchain transactions. Why would you need names?",
        probe: "What exactly is the Travel Rule asking you to send?",
        concepts: [
          { id: "travel", label: "Travel Rule: originator & beneficiary data", rec: "R.16", keywords: ["travel rule", "originator", "beneficiary", "beneficiary information", "originator information", "r.16"], rationale: "R.15/R.16: VASPs must obtain, hold and transmit required originator and beneficiary information." },
          { id: "cpty", label: "Counterparty VASP due diligence", rec: "R.15", keywords: ["counterparty vasp", "counterparty", "licensed", "registered", "vasp due diligence", "receiving vasp"], rationale: "INR.15: assess counterparty VASPs before transmitting data/assets." },
        ],
        hint: { terms: ["Travel Rule", "originator and beneficiary information", "counterparty VASP"], starter: "Under the Travel Rule, every transfer must be accompanied by …" },
      },
      {
        standard: "Some transfers will go to unhosted wallets. That's fine, right?",
        strict: "Most of our flows go to private wallets. We won't be proving who owns them.",
        probe: "So how would you treat transfers to self-hosted wallets?",
        concepts: [
          { id: "unhosted", label: "Unhosted wallet risk & ownership proof", rec: "R.15", keywords: ["unhosted", "self-hosted", "self hosted", "private wallet", "proof of ownership", "wallet ownership", "blockchain analytics"], rationale: "INR.15: unhosted wallet transfers carry higher risk — obtain information, consider ownership proof and analytics." },
          { id: "edd", label: "Enhanced measures", rec: "R.10", keywords: ["enhanced", "edd", "additional checks", "enhanced due diligence", "limits", "restrict"], rationale: "Higher-risk activity requires enhanced measures (R.1/R.10)." },
        ],
        hint: { terms: ["unhosted wallets", "proof of wallet ownership", "blockchain analytics", "enhanced due diligence"], starter: "Transfers to unhosted wallets are considered higher risk, so we will require …" },
      },
      {
        standard: "By the way, our director is the brother of a deputy minister. Does that matter?",
        strict: "Our director's brother is a deputy minister. That's irrelevant — he has nothing to do with the business.",
        probe: "Why would a relative matter at all?",
        concepts: [
          { id: "pep", label: "PEP family member identified", rec: "R.12", keywords: ["pep", "politically exposed", "family member", "close associate", "relative"], rationale: "R.12: PEP requirements apply to family members and close associates of PEPs." },
          { id: "pepedd", label: "Senior approval & source of wealth", rec: "R.12", keywords: ["senior management", "approval", "source of wealth", "source of funds", "enhanced"], rationale: "R.12: senior management approval, source of wealth/funds, enhanced ongoing monitoring." },
        ],
        hint: { terms: ["family member of a PEP", "senior management approval", "source of wealth"], starter: "Yes, it does matter. Family members of PEPs fall under …" },
      },
    ],
    closing: {
      standard: "Understood. We'll send the documents today. Thanks for being clear.",
      strict: "Fine. This is slower than we hoped, but we'll provide the information.",
    },
  },
];

export const getScenario = (id: string) => SCENARIOS.find((s) => s.id === id);
