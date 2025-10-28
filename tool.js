// --- LOGIN FUNCTION ---
function login() {
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value.trim();
  const error = document.getElementById("loginError");

  const validUser = "namopadmavati";
  const validPass = "2025";

  if (user === validUser && pass === validPass) {
    document.getElementById("loginPage").style.display = "none";
    document.getElementById("appPage").style.display = "block";
    error.style.display = "none"; // hide error if previously shown
  } else {
    error.style.display = "block";
  }
}

// --- ESCAPE HTML ---
function escapeHTML(str) {
  return str.replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])
  );
}

// --- PRIMARY RULES ---
const RULES = [
  { type:"ID Theft", reason:"Consumer says the debt is not theirs or indicates identity fraud / never lived there.", keywords:["identity theft","id theft","stolen identity","not my debt","never lived","fraudulent account"] },
  { type:"Bankruptcy", reason:"Account included in bankruptcy or consumer references Chapter 7/13.", keywords:["bankrupt","bankruptcy","chapter 7","chapter 13"] },
  { type:"Military Service", reason:"Consumer references active duty or military protections.", keywords:["military","active duty","deployment","servicemembers"] },
  { type:"Previously Paid", reason:"Consumer indicates the balance was paid, settled or final payment sent.", keywords:["paid in full","previously paid","already paid","settled","final payment","full and final settlement"] },
  { type:"Previously Litigated", reason:"Consumer mentions prior court or legal resolution of the debt.", keywords:["court","judge","lawsuit","settlement","dismissed","litigated"] },
  { type:"Release", reason:"Consumer mentions lease release or termination agreement.", keywords:["release","terminated lease","roommate release","lease nonrenewal","break lease"] },
  { type:"Landlord Failure to Maintain Unit", reason:"Consumer cites maintenance or landlord failure.", keywords:["maintenance","repair","mold","broken","landlord","not fixed"] },
  { type:"Specific Charges Disputed", reason:"Consumer disputes specific charges such as cleaning, deposit, or incorrect balance.", keywords:["charge","fee","carpet","cleaning","deposit","utilities","rental insurance","refund","fob","incorrect balance","painting","flooring","damage"] },
  { type:"Alleges Collection Law Violations by Genesis", reason:"Consumer alleges FDCPA/FCRA or other legal violations.", keywords:["fdcpa","frca","violation","fraudulent collection","unauthorized","law violation"] },
  { type:"Requests Limited Contact", reason:"Consumer asks to stop or limit contact.", keywords:["stop contacting","cease","do not call","do not contact","cease and desist","only in writing"] },
  { type:"Questions About Payment Terms", reason:"Consumer asks about how to pay or settle the account.", keywords:["how to pay","payment","settlement offer","pay my debt","balance pay off","payoff"] },
  { type:"Still on Credit After Reporting Delete", reason:"Consumer says account still appears on credit after being deleted/paid.", keywords:["still on credit","still showing","deleted but still shows","on my credit report"] },
  { type:"Issues with Credit Bureau Reporting", reason:"Consumer reports error or problem with credit bureau reporting.", keywords:["credit bureau","reporting error","experian","equifax","transunion","incorrect reporting"] },
  { type:"General Validation Request", reason:"Consumer requests proof, documentation, or validation of debt.", keywords:["validate","validation","proof","verification","copy of lease","documentation","supporting documents","records"] }
];

// --- SUB-TYPES FOR SPECIFIC CHARGES ---
const CHARGE_TYPES = [
  { label:"Rent", keys:["rent","rental payment","unpaid rent","accelerated rent"] },
  { label:"Insufficient Notice", keys:["notice","insufficient notice","failed notice"] },
  { label:"Lease break", keys:["lease break","broke lease","early termination"] },
  { label:"Damages", keys:["damage","repair","carpet","floor","holes","walls","appliance"] },
  { label:"Accelerated rent", keys:["accelerated rent","early rent","remaining lease"] },
  { label:"Utilities", keys:["utility","utilities","water bill","electric","gas"] },
  { label:"Paint", keys:["paint","painting","repaint"] },
  { label:"Other", keys:[] }
];

// --- MAIN FUNCTION ---
function analyze() {
  const raw = document.getElementById("inputText").value.trim();
  const output = document.getElementById("output");
  if (!raw) {
    output.style.display = "block";
    output.innerHTML = "<b>Please enter a message.</b>";
    return;
  }

  const text = raw.toLowerCase();
  let matched = null;

  for (const rule of RULES) {
    for (const key of rule.keywords) {
      if (text.includes(key)) { matched = rule; break; }
    }
    if (matched) break;
  }

  if (!matched) matched = { type: "Other", reason: "No clear dispute category detected.", keywords: [] };

  // Sub-type detection
  let subType = null;
  if (matched.type === "Specific Charges Disputed") {
    for (const sub of CHARGE_TYPES) {
      for (const key of sub.keys) {
        if (text.includes(key)) { subType = sub.label; break; }
      }
      if (subType) break;
    }
    if (!subType) subType = "Other";
  }

  let html = `<div class="type">Detected Type: ${matched.type}</div>`;
  html += `<div class="reason"><strong>Reason:</strong> ${matched.reason}</div>`;

  if (subType) {
    html += `<div class="reason"><strong>Specific Charge Type:</strong> ${subType}</div>`;
  }

  const evidence = [];
  const lines = raw.split(/\n|\.|\r/);
  for (const line of lines) {
    for (const key of matched.keywords) {
      if (line.toLowerCase().includes(key)) evidence.push(line.trim());
    }
  }

  if (evidence.length > 0) {
    html += `<div class="evidence"><h4>Evidence lines:</h4>`;
    evidence.slice(0, 3).forEach(e => {
      html += `<div class="snippet">${escapeHTML(e).replace(new RegExp("(" + matched.keywords.join("|") + ")", "gi"), "<mark>$1</mark>")}</div>`;
    });
    html += `</div>`;
  } else {
    html += `<div class="snippet">No exact matching line found; please verify manually.</div>`;
  }

  html += `<button class="orange" onclick="document.getElementById('feedbackSection').style.display='block'">❓ I think this type is wrong</button>`;
  output.style.display = "block";
  output.innerHTML = html;
  document.getElementById("feedbackSection").style.display = "none";
}

// --- FEEDBACK FUNCTION ---
function sendFeedback() {
  const fb = document.getElementById("feedbackText").value.trim();
  if (!fb) { alert("Please write feedback before sending."); return; }
  document.getElementById("feedbackResponse").style.display = "block";
  document.getElementById("feedbackResponse").innerText = "✅ Feedback recorded: " + fb;
  document.getElementById("feedbackText").value = "";
}
