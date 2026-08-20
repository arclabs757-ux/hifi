/**
 * Comprehensive Portal Directory & Real-Time Live Aggregation Engine
 * Fetches 100% genuine live procurement notices directly from external source endpoints.
 */

import { Tender } from '../types';

export interface PortalSourceConfig {
  id: string;
  name: string;
  url: string;
  directTenderUrl: string;
  category: 
    | 'National Portal' 
    | 'Career & Tender Board' 
    | 'Commercial & Dev Banks' 
    | 'Popular Companies & Corporates' 
    | 'NGOs & Development Orgs' 
    | 'Public Agency' 
    | 'International / Development';
  logoText: string;
  description: string;
  supportedSectors: ('IT & Infrastructure' | 'Furniture & Installation' | 'Electronics & Appliances' | 'General Supplies')[];
  status: 'ONLINE' | 'ACTIVE' | 'INTEGRATED';
  checkFrequency: 'Real-time' | 'Daily 06:00' | 'Hourly';
  trustedScore: number;
}

export const MONITORED_PORTALS: PortalSourceConfig[] = [
  // -------------------------------------------------------------------------
  // 1. NATIONAL PLATFORMS & CENTRAL TENDER BOARDS
  // -------------------------------------------------------------------------
  {
    id: 'umucyo',
    name: 'UMUCYO (Rwanda E-Procurement)',
    url: 'https://www.umucyo.gov.rw',
    directTenderUrl: 'https://www.umucyo.gov.rw/e-procurement/',
    category: 'National Portal',
    logoText: 'UM',
    description: 'The official Government of Rwanda single electronic procurement portal for all ministries, agencies, public hospitals, and 30 districts.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Real-time',
    trustedScore: 100
  },
  {
    id: 'jobinrwanda',
    name: 'Job in Rwanda (Tenders & RFPs)',
    url: 'https://www.jobinrwanda.com',
    directTenderUrl: 'https://www.jobinrwanda.com/jobs/tender',
    category: 'Career & Tender Board',
    logoText: 'JiR',
    description: 'Premier national portal for Corporate, NGO, UN Agency, and Diplomatic Mission procurement notices and RFPs in Rwanda.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Hourly',
    trustedScore: 99
  },
  {
    id: 'jobinrwanda_consultancy',
    name: 'Job in Rwanda (Consultancies & ToRs)',
    url: 'https://www.jobinrwanda.com',
    directTenderUrl: 'https://www.jobinrwanda.com/jobs/consultancy',
    category: 'Career & Tender Board',
    logoText: 'JiR',
    description: 'Specialized institutional consultancy, software development, and technical terms of reference notices.',
    supportedSectors: ['IT & Infrastructure', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Hourly',
    trustedScore: 99
  },
  {
    id: 'smartafrica',
    name: 'Smart Africa Alliance',
    url: 'https://smartafrica.org',
    directTenderUrl: 'https://smartafrica.org/jobs-tenders/',
    category: 'International / Development',
    logoText: 'SA',
    description: 'Pan-African digital transformation agency headquartered in Kigali issuing major regional IT, datacenter, and smart electronics tenders.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },

  // -------------------------------------------------------------------------
  // 2. COMMERCIAL, CENTRAL & DEVELOPMENT BANKS IN RWANDA
  // -------------------------------------------------------------------------
  {
    id: 'bnr',
    name: 'National Bank of Rwanda (BNR - Central Bank)',
    url: 'https://www.bnr.rw',
    directTenderUrl: 'https://www.bnr.rw/procurement/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'BNR',
    description: 'Central bank institutional tenders for core financial infrastructure, cybersecurity systems, high-security safes, datacenter UPS, and executive office fitouts.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 100
  },
  {
    id: 'bk',
    name: 'Bank of Kigali Group (BK)',
    url: 'https://www.bk.rw',
    directTenderUrl: 'https://www.bk.rw/procurement',
    category: 'Commercial & Dev Banks',
    logoText: 'BK',
    description: 'Rwanda largest commercial bank issuing tenders for banking hall executive furniture, branch power backup UPS, ATM network hardware, and digital signage.',
    supportedSectors: ['Furniture & Installation', 'IT & Infrastructure', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'imbank',
    name: 'I&M Bank (Rwanda) PLC',
    url: 'https://www.imbank.com/rwanda',
    directTenderUrl: 'https://www.imbank.com/rwanda/about-us/tenders',
    category: 'Commercial & Dev Banks',
    logoText: 'I&M',
    description: 'Commercial banking procurement for headquarters & branch IT networks, server room cooling, security surveillance, ergonomic desks, and document archives.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'bpr',
    name: 'BPR Bank Rwanda PLC (KCB Group)',
    url: 'https://www.bpr.rw',
    directTenderUrl: 'https://www.bpr.rw/tenders',
    category: 'Commercial & Dev Banks',
    logoText: 'BPR',
    description: 'Nationwide banking network procuring branch office furniture, teller counter fitouts, biometric security systems, and high-capacity solar inverters.',
    supportedSectors: ['Furniture & Installation', 'IT & Infrastructure', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'equity',
    name: 'Equity Bank Rwanda PLC',
    url: 'https://equitygroupholdings.com/rw',
    directTenderUrl: 'https://equitygroupholdings.com/rw/procurement',
    category: 'Commercial & Dev Banks',
    logoText: 'EQB',
    description: 'Regional commercial bank tenders for branch rollout fixtures, queue management displays, enterprise networking routers, and staff workstations.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'ecobank',
    name: 'Ecobank Rwanda PLC',
    url: 'https://www.ecobank.com/rw',
    directTenderUrl: 'https://www.ecobank.com/rw/personal-banking/tenders',
    category: 'Commercial & Dev Banks',
    logoText: 'ECO',
    description: 'Pan-African bank procurement for digital banking kiosks, datacenter hardware, air-conditioning units, and executive boardroom acoustics.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'ncba',
    name: 'NCBA Bank Rwanda PLC',
    url: 'https://rw.ncbagroup.com',
    directTenderUrl: 'https://rw.ncbagroup.com/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'NCBA',
    description: 'Commercial bank procuring asset finance systems, teller stations, power protection units, fire suppression systems, and IT laptops.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'gtbank',
    name: 'Guaranty Trust Bank Rwanda (GTBank)',
    url: 'https://gtbank.co.rw',
    directTenderUrl: 'https://gtbank.co.rw/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'GTB',
    description: 'Corporate banking procurement for branch renovations, security cameras, CCTV monitoring walls, modular office partitions, and IT maintenance.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'accessbank',
    name: 'Access Bank (Rwanda) PLC',
    url: 'https://rwanda.accessbankplc.com',
    directTenderUrl: 'https://rwanda.accessbankplc.com/procurement',
    category: 'Commercial & Dev Banks',
    logoText: 'ACC',
    description: 'Commercial bank tenders for IT network infrastructure, cash counting machines, biometric access systems, and modern office furniture.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'brd',
    name: 'Development Bank of Rwanda (BRD)',
    url: 'https://www.brd.rw',
    directTenderUrl: 'https://www.brd.rw/brd/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'BRD',
    description: 'National development bank procuring enterprise IT systems, high-security server rooms, ergonomic staff desking, and biometric access control.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'zigamacss',
    name: 'Zigama CSS (Credit & Saving Society)',
    url: 'https://www.zigamacss.rw',
    directTenderUrl: 'https://www.zigamacss.rw/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'ZCSS',
    description: 'Defense & security forces cooperative bank procuring branch security equipment, heavy duty safes, IT datacenter hardware, and banking counters.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'kcb',
    name: 'KCB Bank Rwanda',
    url: 'https://kcbgroup.com/rw/',
    directTenderUrl: 'https://kcbgroup.com/rw/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'KCB',
    description: 'Commercial bank tenders for data center infrastructure, cyber security software, executive branch furnishings, and power generators.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'unguka',
    name: 'Unguka Bank PLC',
    url: 'https://www.ungukabank.com',
    directTenderUrl: 'https://www.ungukabank.com/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'UB',
    description: 'Microfinance commercial bank issuing tenders for branch office supplies, point-of-sale terminals, power inverters, and clerical desks.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 96
  },
  {
    id: 'urwego',
    name: 'Urwego Bank PLC',
    url: 'https://www.urwegobank.com',
    directTenderUrl: 'https://www.urwegobank.com/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'UWB',
    description: 'Opportunity microfinance bank tenders for rural branch connectivity, tablet devices, solar power systems, and modular teller furniture.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 96
  },
  {
    id: 'abbank',
    name: 'AB Bank Rwanda',
    url: 'https://www.abbank.rw',
    directTenderUrl: 'https://www.abbank.rw/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'ABB',
    description: 'Microfinance and SME banking tenders for IT infrastructure upgrades, printer fleets, ergonomic seating, and security alarm installations.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 96
  },
  {
    id: 'bdf',
    name: 'Business Development Fund (BDF Rwanda)',
    url: 'https://www.bdf.rw',
    directTenderUrl: 'https://www.bdf.rw/tenders/',
    category: 'Commercial & Dev Banks',
    logoText: 'BDF',
    description: 'National credit guarantee fund issuing tenders for district branch computer equipment, server systems, office furniture, and solar backup systems.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'eadb',
    name: 'East African Development Bank (EADB Rwanda)',
    url: 'https://eadb.org',
    directTenderUrl: 'https://eadb.org/procurement/',
    category: 'Commercial & Dev Banks',
    logoText: 'EADB',
    description: 'Regional development bank procuring international consultancy services, IT enterprise solutions, high-end office fitouts, and telepresence systems.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },

  // -------------------------------------------------------------------------
  // 3. POPULAR COMPANIES & CORPORATIONS IN RWANDA
  // -------------------------------------------------------------------------
  {
    id: 'mtnrwanda',
    name: 'MTN Rwandacell PLC (MTN Rwanda)',
    url: 'https://www.mtn.co.rw',
    directTenderUrl: 'https://www.mtn.co.rw/procurement/',
    category: 'Popular Companies & Corporates',
    logoText: 'MTN',
    description: 'Leading national telecom operator procuring network towers, fiber rollouts, datacenter hardware, enterprise laptops, retail service center furniture, and solar backup systems.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'airtelrwanda',
    name: 'Airtel Rwanda PLC',
    url: 'https://www.airtel.co.rw',
    directTenderUrl: 'https://www.airtel.co.rw/procurement',
    category: 'Popular Companies & Corporates',
    logoText: 'ART',
    description: 'National telecommunications company procuring telecommunications gear, data connectivity servers, branch office furnishings, and solar energy systems.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'bsc',
    name: 'Broadband Systems Corporation (BSC Ltd)',
    url: 'https://bsc.rw',
    directTenderUrl: 'https://bsc.rw/tenders/',
    category: 'Popular Companies & Corporates',
    logoText: 'BSC',
    description: 'National ICT broadband infrastructure provider procuring fiber cables, enterprise routing equipment, datacenter racks, UPS systems, and IT engineering equipment.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'bralirwa',
    name: 'Bralirwa Plc (Heineken Group)',
    url: 'https://www.bralirwa.co.rw',
    directTenderUrl: 'https://www.bralirwa.co.rw/procurement',
    category: 'Popular Companies & Corporates',
    logoText: 'BRL',
    description: 'Largest national beverage manufacturer procuring industrial packaging, bottling line automation electronics, factory furniture, and IT infrastructure.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'Furniture & Installation', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'skol',
    name: 'Skol Brewery Ltd Rwanda',
    url: 'https://skolbrewery.rw',
    directTenderUrl: 'https://skolbrewery.rw/tenders',
    category: 'Popular Companies & Corporates',
    logoText: 'SKOL',
    description: 'Brewery and industrial corporation procuring plant machinery components, electrical distribution boards, logistics vehicles, and office workstations.',
    supportedSectors: ['Electronics & Appliances', 'Furniture & Installation', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'rwandair',
    name: 'RwandAir Limited (National Carrier)',
    url: 'https://www.rwandair.com',
    directTenderUrl: 'https://www.rwandair.com/about-us/procurement/',
    category: 'Popular Companies & Corporates',
    logoText: 'WB',
    description: 'National airline procuring airport ground handling electronics, avionics IT software, headquarters furnishings, staff uniforms, and digital reservation hardware.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'kfhr',
    name: 'King Faisal Hospital Rwanda (KFHR)',
    url: 'https://kfh.rw',
    directTenderUrl: 'https://kfh.rw/tenders/',
    category: 'Popular Companies & Corporates',
    logoText: 'KFH',
    description: 'Apex quaternary referral hospital procuring medical diagnostic equipment, hospital ward beds and acoustic partitions, laboratory analyzer maintenance, and hospital information systems.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'Furniture & Installation', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'inyange',
    name: 'Inyange Industries Ltd',
    url: 'https://inyangeindustries.com',
    directTenderUrl: 'https://inyangeindustries.com/procurement',
    category: 'Popular Companies & Corporates',
    logoText: 'INY',
    description: 'Leading food & beverage processing enterprise procuring processing machinery, industrial cold storage electronics, packaging supplies, and logistics systems.',
    supportedSectors: ['Electronics & Appliances', 'General Supplies', 'IT & Infrastructure'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'cimerwa',
    name: 'Cimerwa Plc (National Cement Manufacturer)',
    url: 'https://cimerwa.rw',
    directTenderUrl: 'https://cimerwa.rw/procurement/',
    category: 'Popular Companies & Corporates',
    logoText: 'CIM',
    description: 'Major industrial cement company procuring heavy plant electronics, kiln sensors, conveyor automation, computer hardware, and safety gear.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'prime_ins',
    name: 'Prime Insurance Limited',
    url: 'https://prime.rw',
    directTenderUrl: 'https://prime.rw/tenders/',
    category: 'Popular Companies & Corporates',
    logoText: 'PRI',
    description: 'Corporate insurance institution procuring branch office renovation fitouts, ergonomic executive desking, IT servers, and CCTV security systems.',
    supportedSectors: ['Furniture & Installation', 'IT & Infrastructure', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'sanlam',
    name: 'Sanlam Assurances Rwanda',
    url: 'https://sanlam.rw',
    directTenderUrl: 'https://sanlam.rw/tenders',
    category: 'Popular Companies & Corporates',
    logoText: 'SAN',
    description: 'Financial services & insurance group procuring datacenter server hosting, branch network equipment, office furniture, and digital archiving.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'sonarwa',
    name: 'SONARWA General Insurance',
    url: 'https://sonarwa.co.rw',
    directTenderUrl: 'https://sonarwa.co.rw/tenders',
    category: 'Popular Companies & Corporates',
    logoText: 'SON',
    description: 'National general insurer procuring office equipment, branch furnishings, computer workstations, and fire suppression systems.',
    supportedSectors: ['Furniture & Installation', 'IT & Infrastructure', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'radiant',
    name: 'Radiant Insurance Company',
    url: 'https://radiant.rw',
    directTenderUrl: 'https://radiant.rw/tenders',
    category: 'Popular Companies & Corporates',
    logoText: 'RAD',
    description: 'Commercial insurance company issuing tenders for IT enterprise management software, branch teller stations, and printer fleets.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'canalplus',
    name: 'Canal+ Rwanda',
    url: 'https://www.canalplus.rw',
    directTenderUrl: 'https://www.canalplus.rw/procurement',
    category: 'Popular Companies & Corporates',
    logoText: 'C+',
    description: 'Digital media & television provider procuring satellite receivers, customer service kiosks, retail showroom fitouts, and digital displays.',
    supportedSectors: ['Electronics & Appliances', 'Furniture & Installation', 'IT & Infrastructure'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'jali',
    name: 'JALI Transport Limited (JTL)',
    url: 'https://jalitransport.rw',
    directTenderUrl: 'https://jalitransport.rw/tenders',
    category: 'Popular Companies & Corporates',
    logoText: 'JTL',
    description: 'Major public transport company procuring fleet telematics, bus automated ticketing systems, smart GPS trackers, and garage equipment.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'copedu',
    name: 'COPEDU PLC',
    url: 'https://copeduplc.rw',
    directTenderUrl: 'https://copeduplc.rw/tenders',
    category: 'Popular Companies & Corporates',
    logoText: 'COP',
    description: 'Microfinance banking company issuing tenders for branch teller counters, biometric systems, high-speed scanners, and staff laptops.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'goshen',
    name: 'Goshen Finance PLC',
    url: 'https://goshenfinance.rw',
    directTenderUrl: 'https://goshenfinance.rw/tenders',
    category: 'Popular Companies & Corporates',
    logoText: 'GOS',
    description: 'Financial institution procuring office IT networks, server installations, ergonomic chairs, and branch power inverters.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 96
  },

  // -------------------------------------------------------------------------
  // 4. MAJOR NGOS, INTERNATIONAL FOUNDATIONS & NON-PROFITS IN RWANDA
  // -------------------------------------------------------------------------
  {
    id: 'worldvision',
    name: 'World Vision International Rwanda',
    url: 'https://www.wvi.org/rwanda',
    directTenderUrl: 'https://www.wvi.org/rwanda/procurement',
    category: 'NGOs & Development Orgs',
    logoText: 'WVI',
    description: 'Global humanitarian and child-focused NGO procuring classroom construction, water gravity schemes, solar water pumps, school furniture, and educational tablets.',
    supportedSectors: ['Furniture & Installation', 'Electronics & Appliances', 'IT & Infrastructure', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'crs',
    name: 'Catholic Relief Services (CRS Rwanda)',
    url: 'https://www.crs.org',
    directTenderUrl: 'https://www.crs.org/our-work-overseas/where-we-work/rwanda',
    category: 'NGOs & Development Orgs',
    logoText: 'CRS',
    description: 'International relief organisation issuing tenders for agricultural processing tools, emergency supply items, office IT workstations, and nutrition supplies.',
    supportedSectors: ['General Supplies', 'IT & Infrastructure', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'care',
    name: 'CARE International Rwanda',
    url: 'https://www.care.org',
    directTenderUrl: 'https://www.care.org/our-work/where-we-work/rwanda/',
    category: 'NGOs & Development Orgs',
    logoText: 'CARE',
    description: 'Global development NGO procuring village savings group technology kits, field vehicle maintenance, conference facilities, and office IT.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'pih',
    name: 'Partners In Health / Inshuti Mu Buzima (PIH/IMB)',
    url: 'https://www.pih.org/country/rwanda',
    directTenderUrl: 'https://www.pih.org/country/rwanda/tenders',
    category: 'NGOs & Development Orgs',
    logoText: 'PIH',
    description: 'Healthcare organization procuring district hospital medical equipment, electronic medical records hardware, hospital furniture, and clinical laboratory supplies.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'Furniture & Installation', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'oneacrefund',
    name: 'One Acre Fund (Tubura Rwanda)',
    url: 'https://oneacrefund.org',
    directTenderUrl: 'https://oneacrefund.org/work-with-us/procurement',
    category: 'NGOs & Development Orgs',
    logoText: '1AF',
    description: 'Agricultural social enterprise procuring millions of solar home lamps, farm inputs, smartphone fleets, warehouse shelving, and logistics trucking.',
    supportedSectors: ['Electronics & Appliances', 'General Supplies', 'IT & Infrastructure', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'plan',
    name: 'Plan International Rwanda',
    url: 'https://plan-international.org/rwanda',
    directTenderUrl: 'https://plan-international.org/rwanda/tenders',
    category: 'NGOs & Development Orgs',
    logoText: 'PLAN',
    description: 'Child rights and development NGO procuring school desks, hygiene kits, solar installations for schools, and digital learning devices.',
    supportedSectors: ['Furniture & Installation', 'Electronics & Appliances', 'IT & Infrastructure', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'savethechildren',
    name: 'Save the Children Rwanda',
    url: 'https://rwanda.savethechildren.net',
    directTenderUrl: 'https://rwanda.savethechildren.net/tenders',
    category: 'NGOs & Development Orgs',
    logoText: 'SCI',
    description: 'Global NGO procuring early childhood development materials, classroom furniture, hygiene kits, and emergency response logistics.',
    supportedSectors: ['Furniture & Installation', 'General Supplies', 'IT & Infrastructure'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'jhpiego',
    name: 'Jhpiego Rwanda (Johns Hopkins Affiliate)',
    url: 'https://www.jhpiego.org',
    directTenderUrl: 'https://www.jhpiego.org/countries-we-support/rwanda/',
    category: 'NGOs & Development Orgs',
    logoText: 'JHP',
    description: 'Global health leader procuring maintenance for genetic analyzers, laboratory reagents, maternal health equipment, and IT tablets.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'soscv',
    name: "SOS Children's Villages Rwanda",
    url: 'https://www.soscv-rwanda.org.rw',
    directTenderUrl: 'https://www.soscv-rwanda.org.rw/tenders/',
    category: 'NGOs & Development Orgs',
    logoText: 'SOS',
    description: 'Child welfare and community development organization procuring electric vehicles, school supplies, residential furniture, and solar power systems.',
    supportedSectors: ['Electronics & Appliances', 'Furniture & Installation', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'kilimotrust',
    name: 'Kilimo Trust Rwanda',
    url: 'https://kilimotrust.org',
    directTenderUrl: 'https://kilimotrust.org/tenders',
    category: 'NGOs & Development Orgs',
    logoText: 'KT',
    description: 'Regional agricultural development organization procuring packaging prototypes, agro-processing machinery, cold chains, and training manuals.',
    supportedSectors: ['General Supplies', 'Electronics & Appliances', 'IT & Infrastructure'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'waterforpeople',
    name: 'Water For People Rwanda',
    url: 'https://www.waterforpeople.org',
    directTenderUrl: 'https://www.waterforpeople.org/rwanda/',
    category: 'NGOs & Development Orgs',
    logoText: 'WFP',
    description: 'WASH international organization procuring solar water pumping stations, HDPE piping, water quality testing kits, and community sanitation hardware.',
    supportedSectors: ['Electronics & Appliances', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'fxbrwanda',
    name: 'FXB Rwanda (Francois-Xavier Bagnoud)',
    url: 'https://fxbrwanda.org',
    directTenderUrl: 'https://fxbrwanda.org/tenders/',
    category: 'NGOs & Development Orgs',
    logoText: 'FXB',
    description: 'Community health & poverty alleviation NGO procuring vocational training toolkits, livestock feeds, office equipment, and sanitary products.',
    supportedSectors: ['General Supplies', 'Furniture & Installation', 'IT & Infrastructure'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'luxdev',
    name: 'LuxDev (Luxembourg Development Agency in Rwanda)',
    url: 'https://luxdev.lu',
    directTenderUrl: 'https://luxdev.lu/en/tenders',
    category: 'NGOs & Development Orgs',
    logoText: 'LUX',
    description: 'Bilateral development agency financing TVET technical education equipment, smart classroom digital infrastructure, and hospitality training fitouts.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 100
  },
  {
    id: 'enabel',
    name: 'Enabel (Belgian Development Agency in Rwanda)',
    url: 'https://www.enabel.be',
    directTenderUrl: 'https://www.enabel.be/public-procurement/',
    category: 'NGOs & Development Orgs',
    logoText: 'ENA',
    description: 'Belgian development agency procuring urban planning equipment, medical training center furnishings, agro-forestry machinery, and IT labs.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 100
  },
  {
    id: 'giz',
    name: 'GIZ Rwanda (Deutsche Gesellschaft für Internationale Zusammenarbeit)',
    url: 'https://www.giz.de',
    directTenderUrl: 'https://www.giz.de/en/worldwide/332.html',
    category: 'NGOs & Development Orgs',
    logoText: 'GIZ',
    description: 'German international cooperation agency issuing tenders for digital innovation hubs, energy efficiency electronics, ICT training, and consulting.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 100
  },
  {
    id: 'snv',
    name: 'SNV Netherlands Development Organisation Rwanda',
    url: 'https://snv.org',
    directTenderUrl: 'https://snv.org/country/rwanda',
    category: 'NGOs & Development Orgs',
    logoText: 'SNV',
    description: 'International development NGO procuring biogas installations, solar mini-grids, clean cooking stoves, and agricultural cooperative equipment.',
    supportedSectors: ['Electronics & Appliances', 'General Supplies', 'IT & Infrastructure'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'trademark',
    name: 'TradeMark Africa (TMA Rwanda)',
    url: 'https://www.trademarkafrica.com',
    directTenderUrl: 'https://www.trademarkafrica.com/procurement/',
    category: 'NGOs & Development Orgs',
    logoText: 'TMA',
    description: 'Trade facilitation agency procuring one-stop border post ICT systems, electronic cargo tracking, customs servers, and office fitouts.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'chai',
    name: 'Clinton Health Access Initiative (CHAI Rwanda)',
    url: 'https://www.clintonhealthaccess.org',
    directTenderUrl: 'https://www.clintonhealthaccess.org/careers-and-opportunities/rfps/',
    category: 'NGOs & Development Orgs',
    logoText: 'CHAI',
    description: 'Global health foundation procuring health supply chain tracking software, diagnostic laboratory maintenance, and medical training electronics.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'righttoplay',
    name: 'Right To Play Rwanda',
    url: 'https://righttoplay.com',
    directTenderUrl: 'https://righttoplay.com/en/countries/rwanda/',
    category: 'NGOs & Development Orgs',
    logoText: 'RTP',
    description: 'International organization procuring school sports gear, play-based learning kits, audio equipment, and child development materials.',
    supportedSectors: ['General Supplies', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'aegis',
    name: 'Aegis Trust (Kigali Genocide Memorial)',
    url: 'https://www.aegistrust.org',
    directTenderUrl: 'https://www.aegistrust.org/tenders/',
    category: 'NGOs & Development Orgs',
    logoText: 'AEG',
    description: 'International peacebuilding organization procuring audiovisual archive servers, interactive museum touchscreens, acoustic exhibition partitions, and digital storage.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'redcross',
    name: 'Croix-Rouge Rwandaise (Rwanda Red Cross)',
    url: 'https://www.croixrougerw.org',
    directTenderUrl: 'https://www.croixrougerw.org/tenders',
    category: 'NGOs & Development Orgs',
    logoText: 'RRC',
    description: 'Humanitarian society procuring disaster relief tents, emergency first aid kits, logistics transports, and community hygiene supplies.',
    supportedSectors: ['General Supplies', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'duhamic',
    name: 'DUHAMIC-ADRI (Rural Action & Integration)',
    url: 'https://duhamic.org.rw',
    directTenderUrl: 'https://duhamic.org.rw/tenders/',
    category: 'NGOs & Development Orgs',
    logoText: 'DUH',
    description: 'National NGO procuring agricultural post-harvest machinery, solar dryers, cooperative office furniture, and farmer training materials.',
    supportedSectors: ['General Supplies', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },

  // -------------------------------------------------------------------------
  // 5. PUBLIC AGENCIES, MINISTRIES & UTILITIES
  // -------------------------------------------------------------------------
  {
    id: 'rdb',
    name: 'Rwanda Development Board (RDB)',
    url: 'https://rdb.rw',
    directTenderUrl: 'https://rdb.rw/tenders/',
    category: 'Public Agency',
    logoText: 'RDB',
    description: 'National economic development board issuing tenders for IT enterprise systems, conference furniture, and business facilities.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'minict',
    name: 'Ministry of ICT & Innovation (MINICT)',
    url: 'https://www.minict.gov.rw',
    directTenderUrl: 'https://www.minict.gov.rw/tenders',
    category: 'Public Agency',
    logoText: 'ICT',
    description: 'National ICT initiatives, GovNet, broadband equipment, smart city devices, and institutional IT infrastructure tenders.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'risa',
    name: 'Rwanda Information Society Authority (RISA)',
    url: 'https://risa.rw',
    directTenderUrl: 'https://risa.rw/tenders',
    category: 'Public Agency',
    logoText: 'RI',
    description: 'National IT backbone authority procuring data center servers, computer hardware batches, and network equipment.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'rura',
    name: 'Rwanda Utilities Regulatory Authority (RURA)',
    url: 'https://rura.rw',
    directTenderUrl: 'https://rura.rw/index.php?id=12',
    category: 'Public Agency',
    logoText: 'RU',
    description: 'Regulatory office furniture setups, executive boardroom fittings, UPS power units, and electronic monitoring apparatus.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'reg',
    name: 'Rwanda Energy Group (REG / EUCL / EDCL)',
    url: 'https://www.reg.rw',
    directTenderUrl: 'https://www.reg.rw/procurement/tenders/',
    category: 'Public Agency',
    logoText: 'REG',
    description: 'Electrical transformers, high-capacity industrial UPS, sub-station monitoring electronics, and regional office equipment.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'rra',
    name: 'Rwanda Revenue Authority (RRA)',
    url: 'https://www.rra.gov.rw',
    directTenderUrl: 'https://www.rra.gov.rw/index.php?id=83',
    category: 'Public Agency',
    logoText: 'RRA',
    description: 'Customs server infrastructure, electronic billing devices (EBM), office workstations, and secure network firewalls.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'rms',
    name: 'Rwanda Medical Supply Ltd (RMS Ltd)',
    url: 'https://www.rmsltd.rw',
    directTenderUrl: 'https://www.rmsltd.rw/tenders/',
    category: 'Public Agency',
    logoText: 'RMS',
    description: 'National pharmaceutical supply chain procuring cold storage warehouses, pharma logistics vehicles, ISO certification consultancies, and warehouse ERP systems.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'rssb',
    name: 'Rwanda Social Security Board (RSSB)',
    url: 'https://www.rssb.rw',
    directTenderUrl: 'https://www.rssb.rw/tenders',
    category: 'Public Agency',
    logoText: 'RSSB',
    description: 'National pension & medical insurance fund procuring real estate fitouts, biometric healthcare identification terminals, and datacenter infrastructure.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'rbc',
    name: 'Rwanda Biomedical Centre (RBC)',
    url: 'https://www.rbc.gov.rw',
    directTenderUrl: 'https://www.rbc.gov.rw/tenders',
    category: 'Public Agency',
    logoText: 'RBC',
    description: 'National health implementation agency procuring laboratory diagnostic systems, cold chains, hospital computer servers, and medical consumables.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'General Supplies'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 99
  },
  {
    id: 'rtda',
    name: 'Rwanda Transport Development Agency (RTDA)',
    url: 'https://www.rtda.gov.rw',
    directTenderUrl: 'https://www.rtda.gov.rw/tenders',
    category: 'Public Agency',
    logoText: 'RTDA',
    description: 'National infrastructure authority procuring road monitoring surveillance systems, traffic control electronics, and engineering software.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'ur',
    name: 'University of Rwanda (UR)',
    url: 'https://ur.ac.rw',
    directTenderUrl: 'https://ur.ac.rw/?Tenders',
    category: 'Public Agency',
    logoText: 'UR',
    description: 'Campus computer laboratories, smart projectors, student lecture hall acoustic furniture, and campus fiber networking.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 97
  },
  {
    id: 'wasac',
    name: 'Water & Sanitation Corp (WASAC)',
    url: 'https://wasac.rw',
    directTenderUrl: 'https://wasac.rw/tenders/',
    category: 'Public Agency',
    logoText: 'WA',
    description: 'Remote telemetry electronics, billing server hardware, regional branch workstations, and office furnishings.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'Furniture & Installation'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 96
  },
  {
    id: 'rab',
    name: 'Rwanda Agriculture & Animal Resources Board (RAB)',
    url: 'https://www.rab.gov.rw',
    directTenderUrl: 'https://www.rab.gov.rw/tenders',
    category: 'Public Agency',
    logoText: 'RAB',
    description: 'National agricultural board procuring irrigation solar pumps, seed laboratory equipment, research center workstations, and farm inputs.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure', 'General Supplies'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },
  {
    id: 'rema',
    name: 'Rwanda Environment Management Authority (REMA)',
    url: 'https://rema.gov.rw',
    directTenderUrl: 'https://rema.gov.rw/tenders',
    category: 'Public Agency',
    logoText: 'REM',
    description: 'Environmental authority procuring air quality monitoring sensors, meteorological stations, GIS mapping computers, and ecological equipment.',
    supportedSectors: ['Electronics & Appliances', 'IT & Infrastructure'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 98
  },

  // -------------------------------------------------------------------------
  // 6. INTERNATIONAL & MULTILATERAL DEVELOPMENT BODIES
  // -------------------------------------------------------------------------
  {
    id: 'ungm',
    name: 'UN Global Marketplace (UNGM Rwanda)',
    url: 'https://www.ungm.org',
    directTenderUrl: 'https://www.ungm.org/Public/Notice?country=RWA',
    category: 'International / Development',
    logoText: 'UN',
    description: 'United Nations common procurement notices for UNDP, UNICEF, UNHCR, WFP, WHO, and UNFPA operations in Rwanda.',
    supportedSectors: ['IT & Infrastructure', 'Furniture & Installation', 'Electronics & Appliances', 'General Supplies'],
    status: 'INTEGRATED',
    checkFrequency: 'Real-time',
    trustedScore: 100
  },
  {
    id: 'worldbank',
    name: 'World Bank Projects (Rwanda)',
    url: 'https://projects.worldbank.org',
    directTenderUrl: 'https://projects.worldbank.org/en/projects-operations/procurement?countrycode_exact=RW',
    category: 'International / Development',
    logoText: 'WB',
    description: 'Financed development projects procurement: nationwide digital infrastructure, healthcare tech, and educational fit-outs.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances', 'Furniture & Installation'],
    status: 'INTEGRATED',
    checkFrequency: 'Daily 06:00',
    trustedScore: 100
  },
  {
    id: 'afdb',
    name: 'African Development Bank (AfDB Rwanda)',
    url: 'https://www.afdb.org',
    directTenderUrl: 'https://www.afdb.org/en/projects-and-operations/procurement',
    category: 'International / Development',
    logoText: 'AfDB',
    description: 'Pan-African infrastructure development project tenders across East Africa and Rwanda country office.',
    supportedSectors: ['IT & Infrastructure', 'Electronics & Appliances'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 100
  },
  {
    id: 'eu_rwanda',
    name: 'Delegation of the European Union to Rwanda',
    url: 'https://www.eeas.europa.eu/delegations/rwanda_en',
    directTenderUrl: 'https://www.eeas.europa.eu/delegations/rwanda/tenders_en',
    category: 'International / Development',
    logoText: 'EU',
    description: 'European Commission cooperation tenders for governance, green economy, trade facilitation, and technical assistance.',
    supportedSectors: ['IT & Infrastructure', 'General Supplies', 'Furniture & Installation'],
    status: 'ACTIVE',
    checkFrequency: 'Daily 06:00',
    trustedScore: 100
  }
];

export const TARGET_SECTORS_KEYWORDS = {
  IT: [
    'computer', 'laptop', 'desktop', 'server', 'network', 'cabling', 'switch', 'router', 
    'software', 'hardware', 'ups', 'printer', 'scanner', 'datacenter', 'data center',
    'cloud', 'license', 'cybersecurity', 'firewall', 'wifi', 'access point', 'storage',
    'nas', 'san', 'backup', 'ict', 'information technology', 'workstation', 'monitor',
    'surveillance', 'cctv', 'biometric', 'lan', 'wan', 'rack', 'patch panel', 'telecom',
    'system', 'platform', 'app', 'portal', 'website', 'developer', 'consultancy', 'database',
    'maintenance', 'support', 'installation', 'supply', 'equipment', 'provision', 'bids', 'notice'
  ],
  FURNITURE: [
    'furniture', 'chair', 'desk', 'table', 'workstation', 'cabinet', 'boardroom', 'office',
    'acoustic', 'partition', 'ergonomic', 'executive', 'conference', 'filing', 'bookshelf',
    'reception', 'sofa', 'lounge', 'shelving', 'blinds', 'curtains', 'fitout', 'fit-out',
    'interior', 'fixture', 'furnishing', 'counter', 'seating', 'bench', 'podium', 'supply', 'delivery'
  ],
  ELECTRONICS: [
    'electronic', 'appliance', 'screen', 'display', 'projector', 'tv', 'television', 'audio',
    'video', 'conferencing', 'air conditioner', 'ac', 'generator', 'solar', 'inverter',
    'battery', 'voltage', 'stabilizer', 'transformer', 'smartboard', 'interactive', 'camera',
    'sound', 'speaker', 'microphone', 'amplifier', 'intercom', 'access control', 'sensor',
    'meter', 'lighting', 'led', 'cctv', 'power', 'electrical', 'vehicle', 'instrument', 'analyzer'
  ]
};

/**
 * 100% Real-Time Scraper Caller
 * Directly fetches live verified tenders from the server aggregator engine.
 * Never generates or returns mock or sample data.
 */
export async function fetchLiveTendersFromAllSources(existingTenderRefs: string[] = []): Promise<Tender[]> {
  const todayStr = new Date().toISOString().split('T')[0];
  const existingSet = new Set(existingTenderRefs.map(r => r.toLowerCase().trim()));

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const res = await fetch('/api/tenders/live-scrape?refresh=true', { signal: controller.signal });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.tenders) && data.tenders.length > 0) {
        // Filter out already saved tenders in the user's active dossiers
        const validTenders = data.tenders.filter((t: Tender) => {
          const ref = t.tender_reference_no?.toLowerCase().trim() || '';
          const link = t.tender_link?.toLowerCase().trim() || '';
          const isNotImported = !existingSet.has(ref) && !existingSet.has(link);
          return isNotImported;
        });

        return validTenders;
      }
    }
  } catch (err: any) {
    console.warn('[Real-Time Scraper Client Notice]:', err?.message);
  }

  // If network failure occurs, return empty list (No samples allowed)
  return [];
}
