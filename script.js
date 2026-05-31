document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const form = document.getElementById('feedback-form');
  const submitBtn = document.getElementById('submit-btn');
  const modeToggle = document.getElementById('mode-toggle');
  const modeStatusText = document.getElementById('mode-status-text');
  const webhookSettings = document.getElementById('webhook-settings');
  const webhookUrlInput = document.getElementById('webhook-url');
  
  const flowStatus = document.getElementById('flow-status');
  const terminalBody = document.getElementById('terminal-body');
  
  // Nodes
  const nodeTrigger = document.getElementById('node-trigger');
  const nodeAi = document.getElementById('node-ai');
  const nodeIf = document.getElementById('node-if');
  const nodePosEmail = document.getElementById('node-positive-email');
  const nodeNegEmail = document.getElementById('node-negative-email');
  
  // Paths (SVGs)
  const pathTriggerAi = document.getElementById('path-trigger-ai');
  const pathAiIf = document.getElementById('path-ai-if');
  const pathIfPositive = document.getElementById('path-if-positive');
  const pathIfNegative = document.getElementById('path-if-negative');
  const pathPositiveSheet = document.getElementById('path-positive-sheet');
  const pathNegativeSheet = document.getElementById('path-negative-sheet');
  
  // Email Modal
  const emailMockup = document.getElementById('email-mockup');
  const emailSubject = document.getElementById('email-subject');
  const emailRecipient = document.getElementById('email-recipient');
  const emailContent = document.getElementById('email-content');
  const closeEmailBtn = document.getElementById('close-email-btn');
  
  // Sheets
  const sheetsBody = document.getElementById('sheets-body');
  const clearSheetBtn = document.getElementById('clear-sheet-btn');
  
  // State
  let rowCount = 2; // Pre-populated rows count

  // --- 1. TOGGLE MOCK / LIVE MODE ---
  modeToggle.addEventListener('change', (e) => {
    if (e.target.checked) {
      modeStatusText.textContent = "LIVE WEBHOOK MODE";
      modeStatusText.style.color = "#a855f7"; // purple gradient feel
      webhookSettings.classList.add('visible');
      addLogLine('system', '[SYSTEM] Switched to LIVE WEBHOOK mode. Submissions will trigger external POST requests.');
    } else {
      modeStatusText.textContent = "MOCK SIMULATION";
      modeStatusText.style.color = "#6366f1"; // indigo
      webhookSettings.classList.remove('visible');
      addLogLine('system', '[SYSTEM] Switched to MOCK SIMULATION mode.');
    }
  });

  // --- 2. QUICK TEMPLATE BUTTONS ---
  const templateButtons = document.querySelectorAll('.btn-template');
  templateButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('input-name').value = btn.dataset.name;
      document.getElementById('input-email').value = btn.dataset.email;
      document.getElementById('input-feedback').value = btn.dataset.feedback;
      addLogLine('system', `[SYSTEM] Loaded ${btn.textContent} feedback template.`);
    });
  });

  // --- 3. TERMINAL LOGGING UTILITY ---
  function addLogLine(type, text) {
    const line = document.createElement('div');
    line.className = `log-line ${type}`;
    
    // Format timestamp
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    line.textContent = `[${timeStr}] ${text}`;
    
    terminalBody.appendChild(line);
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  // --- 4. CLEAR LOGS & SHEET ---
  clearSheetBtn.addEventListener('click', () => {
    sheetsBody.innerHTML = '';
    rowCount = 0;
    addLogLine('warning', '[SYSTEM] Mock database rows cleared.');
  });

  // --- 5. EMAIL POPUP CLOSE ---
  closeEmailBtn.addEventListener('click', () => {
    emailMockup.classList.remove('visible');
  });

  // Close modal when clicking outside card
  emailMockup.addEventListener('click', (e) => {
    if (e.target === emailMockup) {
      emailMockup.classList.remove('visible');
    }
  });

  // Helper helper function to wait
  const delay = ms => new Promise(res => setTimeout(res, ms));

  // --- 6. FORM SUBMISSION & WORKFLOW ANIMATION ---
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('input-name').value.trim();
    const email = document.getElementById('input-email').value.trim();
    const feedback = document.getElementById('input-feedback').value.trim();
    const isLive = modeToggle.checked;
    
    if (isLive && !webhookUrlInput.value.trim()) {
      alert("Please enter a valid n8n Webhook URL to use Live Webhook Mode.");
      return;
    }

    // Disable Submit Button to prevent overlap
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.5';
    submitBtn.style.cursor = 'not-allowed';
    
    // Reset flow statuses
    resetFlowAnimations();
    flowStatus.textContent = "RUNNING";
    flowStatus.className = "workflow-status running";
    
    addLogLine('trigger', `[TRIGGER] Form Submitted: Name="${name}", Email="${email}"`);

    // Step 1: Trigger Node pulse
    nodeTrigger.classList.add('active-pulse');
    addLogLine('system', '[NODE] Form Trigger active. Reading fields...');
    await delay(1000);

    // Live Webhook API Call
    let webhookResult = null;
    if (isLive) {
      const webhookUrl = webhookUrlInput.value.trim();
      addLogLine('system', `[WEBHOOK] Sending POST request to n8n webhook: ${webhookUrl}`);
      
      // We launch the fetch asynchronously so it doesn't block the UI flow representation,
      // but we wait for it or handle errors gracefully.
      fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ Name: name, Email: email, Feedback: feedback })
      })
      .then(res => {
        addLogLine('success', `[WEBHOOK] n8n Webhook responded with status: ${res.status} ${res.statusText}`);
      })
      .catch(err => {
        addLogLine('error', `[WEBHOOK ERROR] CORS blocked or endpoint offline. (Check n8n configuration)`);
      });
    }

    // Connect trigger -> AI
    pathTriggerAi.classList.add('path-active');
    await delay(1200);

    // Step 2: AI Agent Node
    nodeTrigger.classList.remove('active-pulse');
    nodeAi.classList.add('active-pulse');
    addLogLine('ai', '[NODE] AI Agent Active: Processing sentiment using Groq Llama-3.3-70b...');
    await delay(1800);

    // Run simple rule-based Sentiment analysis
    const sentiment = analyzeSentimentText(feedback);
    addLogLine('ai', `[AI AGENT RESULT] Classified sentiment as: ${sentiment}`);
    
    // Connect AI -> IF
    pathAiIf.classList.add('path-active');
    await delay(1000);

    // Step 3: IF Node
    nodeAi.classList.remove('active-pulse');
    nodeIf.classList.add('active-pulse');
    addLogLine('system', `[NODE] IF Node Active: Evaluating condition [Sentiment == "Positive"]`);
    await delay(1000);

    // Branch routing
    nodeIf.classList.remove('active-pulse');
    const isPositive = (sentiment === 'Positive');
    
    if (isPositive) {
      // Positive path
      pathIfPositive.classList.add('path-active-branch');
      addLogLine('success', '[IF NODE] Branch matched: TRUE (Positive). Directing to Send Thank You Email.');
      await delay(1200);

      nodePosEmail.classList.add('active-success');
      addLogLine('success', `[GMAIL API] Creating thank you message for ${email}`);
      await delay(1000);
      
      // Display Mock Email Modal
      triggerEmailModal(name, email, true);
      
      // Connect Positive Email -> Sheets
      pathPositiveSheet.classList.add('path-active-branch');
    } else {
      // Negative path
      pathIfNegative.classList.add('path-active-branch');
      addLogLine('warning', '[IF NODE] Branch matched: FALSE (Negative). Directing to Send Apology Email.');
      await delay(1200);

      nodeNegEmail.classList.add('active-error');
      addLogLine('warning', `[GMAIL API] Creating apology message for ${email}`);
      await delay(1000);

      // Display Mock Email Modal
      triggerEmailModal(name, email, false);
      
      // Connect Negative Email -> Sheets
      pathNegativeSheet.classList.add('path-active-branch');
    }
    
    await delay(1500);

    // Step 4: sheets logging row
    addLogLine('success', '[NODE] Append Row in Sheet: Writing customer record to spreadsheet...');
    appendSheetRow(name, email, feedback, sentiment);
    await delay(1000);

    // Finish workflow
    flowStatus.textContent = "FINISHED";
    flowStatus.className = "workflow-status finished";
    addLogLine('success', `[SYSTEM] Workflow execution completed successfully.`);
    
    // Reset nodes styles to neutral (except positive/negative email outcome)
    nodePosEmail.classList.remove('active-success');
    nodeNegEmail.classList.remove('active-error');
    
    // Enable submit
    submitBtn.disabled = false;
    submitBtn.style.opacity = '1';
    submitBtn.style.cursor = 'pointer';
  });

  // --- 7. UTILITY FUNCTIONS ---
  
  function resetFlowAnimations() {
    // Remove active pulses from nodes
    nodeTrigger.classList.remove('active-pulse');
    nodeAi.classList.remove('active-pulse');
    nodeIf.classList.remove('active-pulse');
    nodePosEmail.classList.remove('active-success');
    nodeNegEmail.classList.remove('active-error');

    // Remove active styles from lines
    pathTriggerAi.classList.remove('path-active');
    pathAiIf.classList.remove('path-active');
    pathIfPositive.classList.remove('path-active-branch');
    pathIfNegative.classList.remove('path-active-branch');
    pathPositiveSheet.classList.remove('path-active-branch');
    pathNegativeSheet.classList.remove('path-active-branch');
  }

  function analyzeSentimentText(text) {
    const lowerText = text.toLowerCase();
    
    const posKeywords = ['good', 'great', 'excellent', 'love', 'happy', 'awesome', 'best', 'wonderful', 'thanks', 'thank', 'perfect', 'fast', 'impressed', 'amazing', 'satisfied', 'glad'];
    const negKeywords = ['bad', 'slow', 'sorry', 'sad', 'hate', 'issue', 'problem', 'delay', 'disappointed', 'worst', 'fail', 'defect', 'broken', 'poor', 'terrible', 'frustrated', 'annoyed', 'horrible'];
    
    let posCount = 0;
    let negCount = 0;
    
    posKeywords.forEach(word => {
      if (lowerText.includes(word)) posCount++;
    });
    
    negKeywords.forEach(word => {
      if (lowerText.includes(word)) negCount++;
    });
    
    if (posCount === 0 && negCount === 0) {
      // Default fallback
      return "Positive";
    }
    
    return posCount >= negCount ? "Positive" : "Negative";
  }

  function triggerEmailModal(name, email, isPositive) {
    emailRecipient.textContent = email;
    
    if (isPositive) {
      emailSubject.textContent = "Subject: Thank You For Your Feedback!";
      emailContent.textContent = `Hi ${name},

Thank you for your positive feedback.

We appreciate your support.

Regards,
Ambar`;
    } else {
      emailSubject.textContent = "Subject: We value your feedback";
      emailContent.textContent = `Hi ${name},

We are sorry to hear about your negative experience.

We would love to know how we can improve. Our support team will get in touch with you shortly.

Regards,
Ambar`;
    }
    
    emailMockup.classList.add('visible');
  }

  function appendSheetRow(name, email, feedback, sentiment) {
    rowCount++;
    
    const tr = document.createElement('tr');
    tr.className = 'new-row-animation';
    
    const now = new Date();
    const timeStr = now.toISOString().replace('T', ' ').substring(0, 19);
    
    const sentimentBadge = sentiment === 'Positive' 
      ? '<span class="badge badge-pos">Positive</span>' 
      : '<span class="badge badge-neg">Negative</span>';
      
    tr.innerHTML = `
      <td>${rowCount}</td>
      <td>${timeStr}</td>
      <td>${escapeHTML(name)}</td>
      <td>${escapeHTML(email)}</td>
      <td>${escapeHTML(feedback)}</td>
      <td>${sentimentBadge}</td>
      <td><span class="badge-status success">Logged</span></td>
    `;
    
    sheetsBody.appendChild(tr);
    
    // Scroll row into view
    tr.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }
});
