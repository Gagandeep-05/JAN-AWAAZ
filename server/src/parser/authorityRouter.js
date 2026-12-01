export const SUPPORTED_CITIES = [
  { label: 'Auto-Detect from Voice / GPS', city: '', state: '' },
  { label: 'New Delhi, Delhi', city: 'New Delhi', state: 'Delhi' },
  { label: 'Gurugram, Haryana', city: 'Gurugram', state: 'Haryana' },
  { label: 'Pune, Maharashtra', city: 'Pune', state: 'Maharashtra' },
  { label: 'Mumbai, Maharashtra', city: 'Mumbai', state: 'Maharashtra' },
  { label: 'Chennai, Tamil Nadu', city: 'Chennai', state: 'Tamil Nadu' },
  { label: 'Bengaluru, Karnataka', city: 'Bengaluru', state: 'Karnataka' },
  { label: 'Lucknow, Uttar Pradesh', city: 'Lucknow', state: 'Uttar Pradesh' },
  { label: 'Jaipur, Rajasthan', city: 'Jaipur', state: 'Rajasthan' },
  { label: 'Hyderabad, Telangana', city: 'Hyderabad', state: 'Telangana' }
];

const CENTRAL_CPGRAMS_PATTERNS = [
  /national\s*highway/i,
  /\bnh[-\s]?\d+/i,
  /\brailway\b|\btrain\b|\bstation\b/i,
  /\bpost\s*office\b|\bspeed\s*post\b/i,
  /\bairport\b|\bpassport\b|\btelecom\b|\bbsnl\b/i,
  /\bcentral\s*govt\b|\bcpgrams\b/i
];

const STATE_PORTAL_MAP = {
  Delhi: {
    authorityName: 'MCD / NDMC / Delhi PGMS',
    shortCode: 'Delhi PGMS',
    portalName: 'Delhi Public Grievance Monitoring System',
    portalUrl: 'https://pgms.delhi.gov.in',
    escalationOfficer: 'Deputy Commissioner (MCD Zone)',
    wingMap: {
      Electricity: 'BSES / Tata Power Streetlight Cell',
      Sanitation: 'MCD Sanitation & DEMS Wing',
      Roads: 'PWD / MCD Engineering Division',
      'Water Supply': 'Delhi Jal Board (DJB)',
      Drainage: 'MCD Stormwater & DJB Sewer Wing'
    }
  },
  Haryana: {
    authorityName: 'MCG / Haryana CM Window',
    shortCode: 'Haryana CM Window',
    portalName: 'CM Window & Urban Local Bodies Haryana',
    portalUrl: 'https://cmharyanacell.nic.in',
    escalationOfficer: 'Joint Commissioner (ULB / MCG)',
    wingMap: {
      Electricity: 'DHBVN / MCG Electrical Wing',
      Sanitation: 'MCG Swachh Bharat Sanitation Cell',
      Roads: 'GMDA / MCG Roads Division',
      'Water Supply': 'GMDA / PHED Water Supply Wing',
      Drainage: 'MCG Sewerage & Drainage Cell'
    }
  },
  Maharashtra: {
    authorityName: 'Aaple Sarkar / Municipal Corp (BMC/PMC)',
    shortCode: 'Aaple Sarkar',
    portalName: 'Aaple Sarkar Grievance Redressal Portal',
    portalUrl: 'https://grievances.maharashtra.gov.in',
    escalationOfficer: 'Assistant Municipal Commissioner (Ward)',
    wingMap: {
      Electricity: 'MSEDCL / Municipal Street Lighting Dept',
      Sanitation: 'Solid Waste Management (SWM) Dept',
      Roads: 'Municipal Roads & Traffic Engineering Dept',
      'Water Supply': 'Hydraulic Engineer / Water Supply Dept',
      Drainage: 'Storm Water Drains (SWD) & Sewerage Dept'
    }
  },
  'Tamil Nadu': {
    authorityName: 'TN CM Helpline / Greater Chennai Corp',
    shortCode: 'TN CM Helpline',
    portalName: 'Mudhalvarin Mugavari (CM Helpline 1100)',
    portalUrl: 'https://cmhelpline.tnega.org',
    escalationOfficer: 'Zonal Officer / Regional Deputy Commissioner',
    wingMap: {
      Electricity: 'TANGEDCO / GCC Electrical Dept',
      Sanitation: 'GCC Solid Waste Management Dept',
      Roads: 'Bus Route Roads & Bridges Dept',
      'Water Supply': 'CMWSSB (Metro Water) / TWAD Board',
      Drainage: 'GCC Storm Water Drain & Sewerage Wing'
    }
  },
  Karnataka: {
    authorityName: 'BBMP Sahaaya / Janaspandana',
    shortCode: 'BBMP Sahaaya',
    portalName: 'Janaspandana Integrated Grievance Portal',
    portalUrl: 'https://ipgrs.karnataka.gov.in',
    escalationOfficer: 'BBMP Joint Commissioner (Zone)',
    wingMap: {
      Electricity: 'BESCOM / BBMP Streetlight Cell',
      Sanitation: 'BBMP Solid Waste Management',
      Roads: 'BBMP Road Infrastructure Wing',
      'Water Supply': 'BWSSB Water Supply Division',
      Drainage: 'BBMP Storm Water Drain (SWD) Cell'
    }
  },
  'Uttar Pradesh': {
    authorityName: 'UP Jansunwai (IGRS)',
    shortCode: 'UP Jansunwai',
    portalName: 'Jansunwai Samadhan Portal (IGRS)',
    portalUrl: 'https://jansunwai.up.nic.in',
    escalationOfficer: 'Nagar Ayukt / District Magistrate Cell',
    wingMap: {
      Electricity: 'UPPCL / Nagar Nigam Lighting Cell',
      Sanitation: 'Nagar Nigam Swachhata Wing',
      Roads: 'UP PWD / Nagar Nigam Construction Wing',
      'Water Supply': 'Jal Kal / Jal Nigam Department',
      Drainage: 'Jal Nigam Sewerage & Drainage Wing'
    }
  },
  Rajasthan: {
    authorityName: 'Rajasthan Sampark (181)',
    shortCode: 'Raj Sampark',
    portalName: 'Rajasthan Sampark Centralized Grievance Portal',
    portalUrl: 'https://sampark.rajasthan.gov.in',
    escalationOfficer: 'Municipal Commissioner / District Collector Cell',
    wingMap: {
      Electricity: 'JVVNL / Nagar Nigam Light Wing',
      Sanitation: 'Nagar Nigam Health & Sanitation',
      Roads: 'JDA / PWD Roads Division',
      'Water Supply': 'PHED Water Supply Department',
      Drainage: 'Nagar Nigam Sewer & Drainage Wing'
    }
  },
  Telangana: {
    authorityName: 'GHMC MyGHMC / Prajavani',
    shortCode: 'GHMC / Prajavani',
    portalName: 'MyGHMC & Prajavani Grievance System',
    portalUrl: 'https://www.ghmc.gov.in',
    escalationOfficer: 'GHMC Zonal Commissioner',
    wingMap: {
      Electricity: 'TSSPDCL / GHMC Streetlight Wing',
      Sanitation: 'GHMC Sanitation & Swachh Cell',
      Roads: 'GHMC Engineering & Roads Division',
      'Water Supply': 'HMWSSB Water Supply Wing',
      Drainage: 'HMWSSB Sewerage & Drainage Cell'
    }
  }
};

const SLA_HOURS_BY_URGENCY = {
  Critical: 12,
  High: 24,
  Medium: 48,
  Low: 72
};

export function routeToAuthority({
  department = 'Sanitation',
  location = '',
  city = '',
  state = '',
  transcript = '',
  urgency = 'Medium'
} = {}) {
  const combinedText = `${transcript} ${location}`.trim();
  const isCentral = CENTRAL_CPGRAMS_PATTERNS.some((re) => re.test(combinedText));
  const slaHours = SLA_HOURS_BY_URGENCY[urgency] || 48;

  if (isCentral) {
    return {
      jurisdiction: 'Central (CPGRAMS)',
      authorityName: 'CPGRAMS (DARPG — Government of India)',
      shortCode: 'CPGRAMS (Central)',
      departmentWing: `Central Ministry Nodal Cell — ${department} / Infrastructure`,
      portalName: 'Centralized Public Grievance Redress & Monitoring System',
      portalUrl: 'https://pgportal.gov.in',
      escalationOfficer: 'Director of Public Grievances (Central Nodal Officer)',
      slaHours,
      city: city || 'National Jurisdiction',
      state: state || 'India (Central)',
      dispatchMode: 'Pitch Preview (CPGRAMS API Bridge Ready)'
    };
  }

  const stateEntry = STATE_PORTAL_MAP[state];
  if (stateEntry) {
    return {
      jurisdiction: 'State / Municipal ULB',
      authorityName: stateEntry.authorityName,
      shortCode: stateEntry.shortCode,
      departmentWing: stateEntry.wingMap[department] || `${department} Wing`,
      portalName: stateEntry.portalName,
      portalUrl: stateEntry.portalUrl,
      escalationOfficer: stateEntry.escalationOfficer,
      slaHours,
      city: city || state,
      state,
      dispatchMode: 'Pitch Preview (State Portal Bridge Ready)'
    };
  }

  return {
    jurisdiction: 'Municipal ULB / MoHUA',
    authorityName: 'Swachhata-MoHUA / Local Municipal Body',
    shortCode: 'Swachhata / ULB',
    departmentWing: `Municipal ${department} Division (CPGRAMS Escalation Path)`,
    portalName: 'Swachhata-MoHUA & CPGRAMS State Fallback',
    portalUrl: 'https://pgportal.gov.in',
    escalationOfficer: 'Municipal Commissioner / District Grievance Officer',
    slaHours,
    city: city || 'Local City',
    state: state || 'State Pending Selection',
    dispatchMode: 'Pitch Preview (Ready for Govt API Bridge)'
  };
}
