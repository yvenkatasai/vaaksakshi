/**
 * Legal Letter Validation Utility for VaakSakshi
 * Validates generated letters against universal legal rules and category-specific requirements
 */

export function validateLetter(letterData, category) {
  const errors = [];
  const warnings = [];
  const passed = [];

  const letterBody = letterData.letter_body || '';
  const letterSubject = letterData.letter_subject || '';

  // ============ UNIVERSAL RULES VALIDATION ============

  // Rule 1: Check for "Hon'ble" when addressing commission/court
  if (['CONSUMER', 'RTI', 'POLICE', 'LABOUR'].includes(category)) {
    if (letterBody.includes("Hon'ble") || letterBody.includes('Honorable')) {
      passed.push('Uses "Hon\'ble" for addressing authority');
    } else {
      warnings.push('Consider using "Hon\'ble" when addressing quasi-judicial bodies');
    }
  }

  // Rule 2: Check for third person reference (Complainant/Petitioner)
  if (letterBody.includes('the Complainant') || letterBody.includes('the Petitioner') || letterBody.includes('your complainant')) {
    passed.push('Uses third person reference for complainant');
  } else {
    warnings.push('Consider using third person (the Complainant) in formal letters');
  }

  // Rule 3: Check monetary amounts have both digits and words
  const rupeePattern = /Rs\.\s*[\d,]+/g;
  const rupeeMatches = letterBody.match(rupeePattern);
  if (rupeeMatches && rupeeMatches.length > 0) {
    let allAmountsHaveWords = true;
    rupeeMatches.forEach(match => {
      const amount = match.replace(/Rs\.\s*/, '').replace(/,/, '');
      const wordsPattern = new RegExp(`Rupees\\s+\\w+`, 'i');
      if (!wordsPattern.test(letterBody)) {
        allAmountsHaveWords = false;
      }
    });
    if (allAmountsHaveWords) {
      passed.push('Monetary amounts written in both digits and words');
    } else {
      warnings.push('Ensure all monetary amounts are written in both digits AND words (e.g., Rs.45,000/- (Rupees Forty-Five Thousand Only))');
    }
  }

  // Rule 4: Check dates are in full format (not DD/MM/YYYY)
  const shortDatePattern = /\d{1,2}\/\d{1,2}\/\d{2,4}/;
  if (shortDatePattern.test(letterBody)) {
    errors.push('Dates should be in full format (e.g., "3rd April 2025" NOT "3/4/2025")');
  } else {
    passed.push('Dates are in full format');
  }

  // Rule 5: Check for "pray" usage in relief section
  if (letterBody.toLowerCase().includes('pray') || letterBody.toLowerCase().includes('prayed')) {
    passed.push('Uses formal legal term "pray" for requests');
  } else {
    warnings.push('Consider using "it is therefore most humbly prayed that..." for relief section');
  }

  // Rule 6: Check for annexures mentioned
  const annexurePattern = /Annexure\s*[A-J]|Enclosure|Attachment/gi;
  if (annexurePattern.test(letterBody)) {
    passed.push('Lists annexures/documents attached');
  } else {
    errors.push('Must list annexures - tell reader exactly what documents are attached (Annexure A, Annexure B, etc.)');
  }

  // Rule 7: Check prayer section uses lettering (a), (b), (c)
  const prayerLetterPattern = /\([a-z]\)|\([a-z]\)/;
  if (prayerLetterPattern.test(letterBody)) {
    passed.push('Prayer section uses lettering (a), (b), (c)');
  } else {
    warnings.push('Prayer/relief section should use lettering (a), (b), (c) - NOT numbering');
  }

  // Rule 8: Check for "Yours faithfully" (not "Yours sincerely")
  if (letterBody.includes('Yours faithfully') || letterBody.includes('Yours faithfully')) {
    passed.push('Ends with "Yours faithfully" (correct for formal letters)');
  } else if (letterBody.includes('Yours sincerely')) {
    errors.push('Use "Yours faithfully" NOT "Yours sincerely" for formal/official letters');
  } else {
    warnings.push('Letter should end with "Yours faithfully"');
  }

  // Rule 9: Check for signature block elements
  const hasNameField = letterBody.includes('Name:') || letterBody.includes('Signature');
  const hasAddressField = letterBody.includes('Address:') || letterBody.includes('Place:');
  const hasMobileField = letterBody.includes('Mobile') || letterBody.includes('Phone') || letterBody.includes('Contact');

  if (hasNameField && hasAddressField) {
    passed.push('Includes signature block with name and address');
  } else {
    errors.push('Signature block must include: full name, address, mobile number');
  }

  // Rule 10: Check for verification declaration (for quasi-judicial bodies)
  if (['CONSUMER', 'POLICE', 'LABOUR'].includes(category)) {
    const verificationPattern = /verify|affirm|declare|solemnly|true.*knowledge/i;
    if (verificationPattern.test(letterBody)) {
      passed.push('Includes verification declaration');
    } else {
      warnings.push('Consider adding verification: "I hereby affirm that contents are true to best of my knowledge"');
    }
  }

  // ============ STRUCTURE RULES ============

  // Check for specific addressee (not "To Whom It May Concern")
  if (letterBody.toLowerCase().includes('to whom it may concern')) {
    errors.push('Never use "To Whom It May Concern" - always address to specific named authority');
  } else {
    passed.push('Addressed to specific authority');
  }

  // Check subject line specificity
  if (letterSubject.length < 20) {
    errors.push('Subject line must be specific - name the violation, the law, and the relief sought');
  } else if (letterSubject.includes('regarding') || letterSubject.includes('complaint') || letterSubject.includes('application')) {
    passed.push('Subject line is specific');
  } else {
    warnings.push('Subject line should clearly indicate the nature of the letter');
  }

  // Check for numbered facts/paragraphs
  const numberedPattern = /^\d+[\.\)]|^\([a-z]\)/m;
  if (numberedPattern.test(letterBody)) {
    passed.push('Facts are numbered paragraph by paragraph');
  } else {
    warnings.push('Facts should be numbered paragraph by paragraph, one fact per paragraph');
  }

  // Check for specific law sections cited
  const lawCitationPattern = /Section\s*\d+|Article\s*\d+|Act\s+\d{4}|BNS|BNSS|CPA/i;
  if (lawCitationPattern.test(letterBody)) {
    passed.push('Cites specific law sections');
  } else {
    errors.push('Must cite specific sections of applicable laws');
  }

  // Check for cause of action statement
  const causeOfActionPattern = /occurred|arose|happened|on.*date|since|when/i;
  if (causeOfActionPattern.test(letterBody)) {
    passed.push('States cause of action clearly');
  } else {
    warnings.push('Clearly state what happened, when it happened, why it is illegal');
  }

  // Check for specific relief in rupees
  const reliefPattern = /refund|compensation|relief|amount.*Rs\./i;
  if (reliefPattern.test(letterBody)) {
    passed.push('Relief sought includes specific monetary amount');
  } else {
    errors.push('Relief sought must be specific and in rupees - never just "appropriate relief"');
  }

  // ============ CATEGORY-SPECIFIC VALIDATION ============

  if (category === 'CONSUMER') {
    if (letterBody.includes('Consumer Protection Act') || letterBody.includes('CPA 2019')) {
      passed.push('Cites Consumer Protection Act 2019');
    } else {
      errors.push('Must cite Consumer Protection Act 2019');
    }
    if (letterBody.includes('deficiency') || letterBody.includes('defect') || letterBody.includes('unfair trade')) {
      passed.push('Defines the deficiency/defect/unfair practice');
    }
  }

  if (category === 'RTI') {
    if (letterBody.includes('RTI Act 2005') || letterBody.includes('Right to Information')) {
      passed.push('Cites RTI Act 2005');
    } else {
      errors.push('Must cite Right to Information Act 2005');
    }
    if (letterBody.includes('Section 6(1)')) {
      passed.push('References Section 6(1) for RTI application');
    }
    if (letterBody.includes('30 days') || letterBody.includes('thirty days')) {
      passed.push('Mentions 30-day response deadline');
    }
  }

  if (category === 'POLICE') {
    if (letterBody.includes('BNS') || letterBody.includes('BNSS') || letterBody.includes('Bharatiya Nyaya') || letterBody.includes('Bharatiya Nagarik')) {
      passed.push('Cites BNS/BNSS 2023');
    } else {
      errors.push('Must cite Bharatiya Nyaya Sanhita (BNS) 2023 and BNSS 2023');
    }
    if (letterBody.includes('Section 173') || letterBody.includes('FIR')) {
      passed.push('Requests FIR registration under BNSS Section 173');
    }
    if (letterBody.includes('cognizable')) {
      passed.push('Explicitly states cognizable offence');
    } else {
      warnings.push('Should explicitly state "cognizable offence"');
    }
  }

  if (category === 'BANK') {
    if (letterBody.includes('RBI') || letterBody.includes('Banking Ombudsman')) {
      passed.push('References RBI Banking Ombudsman Scheme');
    } else {
      errors.push('Must cite RBI Banking Ombudsman Scheme');
    }
    if (letterBody.includes('30 days') || letterBody.includes('thirty days')) {
      passed.push('Gives 30-day deadline for resolution');
    }
    if (letterBody.includes('cms.rbi.org.in')) {
      passed.push('Mentions RBI Ombudsman portal for escalation');
    }
  }

  if (category === 'LABOUR') {
    if (letterBody.includes('Payment of Wages') || letterBody.includes('Industrial Disputes') || letterBody.includes('Shops and Establishments')) {
      passed.push('Cites relevant labour law');
    } else {
      warnings.push('Should cite specific labour law (Payment of Wages Act, Industrial Disputes Act, etc.)');
    }
  }

  if (category === 'MUNICIPAL') {
    if (letterBody.includes('Municipal') || letterBody.includes('AP Public Services Delivery Guarantee Act')) {
      passed.push('Cites municipal authority and/or AP Public Services Delivery Guarantee Act 2017');
    }
    if (letterBody.includes('1902') || letterBody.includes('CM Helpline')) {
      passed.push('Mentions AP CM Helpline 1902 for escalation');
    }
  }

  // ============ SUMMARY ============

  const summary = {
    isValid: errors.length === 0,
    errors,
    warnings,
    passed,
    score: Math.max(0, 100 - (errors.length * 15) - (warnings.length * 5)),
    recommendations: [
      ...errors.map(e => `❌ MUST FIX: ${e}`),
      ...warnings.map(w => `⚠️ SHOULD FIX: ${w}`)
    ]
  };

  return summary;
}

// Export a middleware version for Express
export function validateLetterMiddleware(req, res, next) {
  if (req.body && req.body.letterData && req.body.category) {
    const validation = validateLetter(req.body.letterData, req.body.category);
    req.validation = validation;
  }
  next();
}
