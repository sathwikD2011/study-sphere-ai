import type { School } from '../types/studySphere';

export const INDIAN_STATES_AND_UTS: readonly string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman & Nicobar Islands',
  'Chandigarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi (NCT)',
  'Jammu & Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const INDIA_UDISE_SCALE_SUMMARY = {
  totalSchoolsLabel: '14.9 Lakh+',
  statesAndUts: 36,
  districts: 780,
};

function makeSchool(
  id: string,
  name: string,
  city: string,
  district: string,
  state: string,
  board: string,
  schoolType: string,
  code: string
): School {
  return {
    id,
    name,
    city,
    district,
    state,
    country: 'India',
    board,
    schoolType,
    verificationCode: code,
    createdBy: 'pan_india_directory',
    verified: true,
  };
}

/**
 * Curated Pan-India Schools Directory covering all 28 States and 8 Union Territories,
 * with deep coverage across Rajahmundry / East Godavari, AP, Telangana, and major Indian districts.
 * Paired with the live All-India 14.9 Lakh+ School Finder backend (/api/schools/search)
 * and instant custom school registration.
 */
export const ALL_INDIA_SCHOOLS: School[] = [
  // ========================
  // RAJAHMUNDRY & EAST GODAVARI / KAKINADA / KONASEEMA (ANDHRA PRADESH)
  // ========================
  makeSchool('ind_ap_tirumala_proactive_rjy', 'Tirumala Proactive School (E.M)', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'TPS-RJY-2026'),
  makeSchool('ind_ap_tirumala_morampudi_rjy', 'Tirumala High School Morampudi', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'THS-RJY-2026'),
  makeSchool('ind_ap_tirumala_jc_katheru', 'Tirumala Educational Institutes Katheru', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP Inter (BIEAP)', 'Private', 'TEI-RJY-2026'),
  makeSchool('ind_ap_srigowthami_smart_rjy', 'Sri Gowthami Smart School Danavaipeta', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'SGS-DNV-2026'),
  makeSchool('ind_ap_srigowthami_sriramnagar_rjy', 'Sri Gowthami Smart School Sri Ram Nagar', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'SGS-SRN-2026'),
  makeSchool('ind_ap_srigowthami_public_rjy', 'Sri Gowthami Public High School Tilak Road', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'SGP-TLK-2026'),
  makeSchool('ind_ap_gowthami_vidyaniketan_rjy', 'Gowthami Vidya Niketan High School', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'GVN-RJY-2026'),
  makeSchool('ind_ap_bhashyam_rajahmundry', 'Bhashyam High School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'BHS-RJY-2026'),
  makeSchool('ind_ap_bhashyam_blooms_rjy', 'Bhashyam Blooms Danavaipeta', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Private', 'BBL-RJY-2026'),
  makeSchool('ind_ap_kkr_gowtham_rjy', 'Dr. K.K.R. Gowtham School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'KKR-RJY-2026'),
  makeSchool('ind_ap_chaitanya_rjy', 'Sri Chaitanya Techno School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'SCT-RJY-2026'),
  makeSchool('ind_ap_narayana_rjy', 'Narayana E-Techno School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'NAR-RJY-2026'),
  makeSchool('ind_ap_dps_rjy', 'Delhi Public School Rajahmundry (Lalacheruvu)', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Private', 'DPS-RJY-2026'),
  makeSchool('ind_ap_kvs_ongc_rjy', 'Kendriya Vidyalaya ONGC Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Central Govt (KVS)', 'KV-RJY-2026'),
  makeSchool('ind_ap_sriprakash_rjy', 'Sri Prakash Synergy School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Private', 'SPS-RJY-2026'),
  makeSchool('ind_ap_stanns_rjy', 'St. Anns E.M. High School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Mission Aided', 'STAN-RJY-26'),
  makeSchool('ind_ap_schade_girls_rjy', 'Schade Girls High School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'State Aided', 'SCH-RJY-2026'),
  makeSchool('ind_ap_vt_high_rjy', 'V.T. High School (Viresalingam Theistic)', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'State Aided', 'VTH-RJY-2026'),
  makeSchool('ind_ap_skvt_rjy', 'S.K.V.T. English Medium High School', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'State Aided', 'SKVT-RJY-26'),
  makeSchool('ind_ap_govt_model_rjy', 'Govt Town Model High School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'State Govt', 'GTM-RJY-2026'),
  makeSchool('ind_ap_mchs_danavaipeta_rjy', 'Municipal Corporation High School Danavaipeta', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Municipal Govt', 'MCH-RJY-2026'),
  makeSchool('ind_ap_zphs_katheru_rjy', 'ZPHS Katheru (Rajamahendravaram Rural)', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'State Govt (ZPHS)', 'ZPH-KTH-2026'),
  makeSchool('ind_ap_zphs_dowleswaram', 'ZPHS Dowleswaram', 'Dowleswaram', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'State Govt (ZPHS)', 'ZPH-DWL-2026'),
  makeSchool('ind_ap_zphs_hukumpeta', 'ZPHS Hukumpeta', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'State Govt (ZPHS)', 'ZPH-HKM-2026'),
  makeSchool('ind_ap_apms_rajanagaram', 'AP Model School Rajanagaram', 'Rajanagaram', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'AP Model School', 'APMS-RJN-26'),
  makeSchool('ind_ap_apms_korukonda', 'AP Model School Korukonda', 'Korukonda', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'AP Model School', 'APMS-KRK-26'),
  makeSchool('ind_ap_nri_springs_rjy', 'NRIs Indian Springs School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Private', 'NRI-RJY-2026'),
  makeSchool('ind_ap_satyasai_rjy', 'Sri Satya Sai Gurukulam Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Trust School', 'SSS-RJY-2026'),
  makeSchool('ind_ap_bhavans_rjy', 'Bharatiya Vidya Bhavans Public School', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Private', 'BVB-RJY-2026'),
  makeSchool('ind_ap_littleflower_rjy', 'Little Flower E.M. High School', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'LFS-RJY-2026'),
  makeSchool('ind_ap_aditya_public_rjy', 'Aditya Public High School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'ADI-RJY-2026'),
  makeSchool('ind_ap_vikas_rjy', 'Vikas High School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'VIK-RJY-2026'),
  makeSchool('ind_ap_futurekids_rjy', 'Future Kids School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Private', 'FKS-RJY-2026'),
  makeSchool('ind_ap_roots_rjy', 'Roots School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'CBSE', 'Private', 'RTS-RJY-2026'),
  makeSchool('ind_ap_suryadeepthi_rjy', 'Surya Deepthi E.M. High School', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'SDP-RJY-2026'),
  makeSchool('ind_ap_montessori_rjy', 'Montessori E.M. High School Rajahmundry', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'MNT-RJY-2026'),
  makeSchool('ind_ap_prathibha_rjy', 'Prathibha Vidyaniketan High School', 'Rajahmundry', 'East Godavari', 'Andhra Pradesh', 'AP SSC', 'Private', 'PVN-RJY-2026'),
  makeSchool('ind_ap_jnv_peddapuram', 'Jawahar Navodaya Vidyalaya Peddapuram', 'Peddapuram', 'Kakinada', 'Andhra Pradesh', 'CBSE', 'Central Govt (JNV)', 'JNV-PDP-2026'),
  makeSchool('ind_ap_ashram_kakinada', 'Ashram Public School Kakinada', 'Kakinada', 'Kakinada', 'Andhra Pradesh', 'CBSE', 'Private', 'APS-KKD-2026'),
  makeSchool('ind_ap_aditya_kakinada', 'Aditya School Kakinada', 'Kakinada', 'Kakinada', 'Andhra Pradesh', 'AP SSC', 'Private', 'ADI-KKD-2026'),
  makeSchool('ind_ap_kvs_kakinada', 'Kendriya Vidyalaya Kakinada', 'Kakinada', 'Kakinada', 'Andhra Pradesh', 'CBSE', 'Central Govt (KVS)', 'KV-KKD-2026'),
  makeSchool('ind_ap_zphs_amalapuram', 'ZPHS Amalapuram (Konaseema)', 'Amalapuram', 'Dr. B.R. Ambedkar Konaseema', 'Andhra Pradesh', 'AP SSC', 'State Govt (ZPHS)', 'ZPH-AMP-2026'),

  // ========================
  // ANDHRA PRADESH (STATE-WIDE DISTRICTS)
  // ========================
  makeSchool('ind_ap_zp_vijayawada', 'ZPHS Patamata (AP State Model)', 'Vijayawada', 'NTR', 'Andhra Pradesh', 'AP SSC', 'State Govt', 'AP-ZP-2026'),
  makeSchool('ind_ap_kvs_visakhapatnam', 'Kendriya Vidyalaya Waltair', 'Visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh', 'CBSE', 'Central Govt (KVS)', 'KV-VSP-2026'),
  makeSchool('ind_ap_timpany_visakhapatnam', 'Timpany School Asilmetta', 'Visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh', 'ICSE', 'Private', 'TMP-VSP-2026'),
  makeSchool('ind_ap_jnv_guntur', 'Jawahar Navodaya Vidyalaya Maddirala', 'Guntur', 'Palnadu', 'Andhra Pradesh', 'CBSE', 'Central Govt (JNV)', 'JNV-GNT-2026'),
  makeSchool('ind_ap_sainik_korukonda', 'Sainik School Korukonda', 'Vizianagaram', 'Vizianagaram', 'Andhra Pradesh', 'CBSE', 'Sainik School', 'SSK-2026'),
  makeSchool('ind_ap_sainik_kalikiri', 'Sainik School Kalikiri', 'Kalikiri', 'Annamayya', 'Andhra Pradesh', 'CBSE', 'Sainik School', 'SSKL-2026'),
  makeSchool('ind_ap_apms_tirupati', 'AP Model School Chandragiri', 'Tirupati', 'Tirupati', 'Andhra Pradesh', 'AP SSC', 'AP Model School', 'APMS-TPT-26'),
  makeSchool('ind_ap_sv_tirupati', 'S.V. High School Tirupati', 'Tirupati', 'Tirupati', 'Andhra Pradesh', 'AP SSC', 'State Aided', 'SVH-TPT-2026'),
  makeSchool('ind_ap_narayana_nellore', 'Narayana High School', 'Nellore', 'SPSR Nellore', 'Andhra Pradesh', 'AP SSC', 'Private', 'NAR-NLR-2026'),
  makeSchool('ind_ap_chaitanya_vijayawada', 'Sri Chaitanya Techno School Vijayawada', 'Vijayawada', 'NTR', 'Andhra Pradesh', 'AP SSC', 'Private', 'SCT-VJA-2026'),
  makeSchool('ind_ap_loyola_vijayawada', 'Loyola Public School Nallapadu', 'Guntur', 'Guntur', 'Andhra Pradesh', 'ICSE', 'Private Aided', 'LPS-GNT-2026'),
  makeSchool('ind_ap_apj_kakinada', 'PR Govt Boys High School & Junior College', 'Kakinada', 'Kakinada', 'Andhra Pradesh', 'AP Inter (BIEAP)', 'State Govt', 'PRG-KKD-2026'),
  makeSchool('ind_ap_rishi_kurnool', 'Montessori Indus EM High School Kurnool', 'Kurnool', 'Kurnool', 'Andhra Pradesh', 'AP SSC', 'Private', 'MNT-KNL-2026'),
  makeSchool('ind_ap_anantapur_govt', 'Govt Town Model High School Anantapur', 'Anantapur', 'Anantapur', 'Andhra Pradesh', 'AP SSC', 'State Govt', 'GTM-ATP-2026'),
  makeSchool('ind_ap_zphs_bhimavaram', 'ZPHS Bhimavaram', 'Bhimavaram', 'West Godavari', 'Andhra Pradesh', 'AP SSC', 'State Govt (ZPHS)', 'ZPH-BVRM-26'),
  makeSchool('ind_ap_zphs_eluru', 'Govt High School Eluru', 'Eluru', 'Eluru', 'Andhra Pradesh', 'AP SSC', 'State Govt', 'GHS-ELR-2026'),
  makeSchool('ind_ap_zphs_ongole', 'PVR Municipal High School Ongole', 'Ongole', 'Prakasam', 'Andhra Pradesh', 'AP SSC', 'Municipal Govt', 'PVR-OGL-2026'),
  makeSchool('ind_ap_zphs_kadapa', 'Govt High School Kadapa', 'Kadapa', 'YSR Kadapa', 'Andhra Pradesh', 'AP SSC', 'State Govt', 'GHS-KDP-2026'),
  makeSchool('ind_ap_zphs_srikakulam', 'Govt High School Srikakulam', 'Srikakulam', 'Srikakulam', 'Andhra Pradesh', 'AP SSC', 'State Govt', 'GHS-SKL-2026'),

  // ========================
  // TELANGANA
  // ========================
  makeSchool('ind_ts_kvs_hyderabad', 'Kendriya Vidyalaya Bowenpally', 'Hyderabad', 'Hyderabad', 'Telangana', 'CBSE', 'Central Govt (KVS)', 'KV-HYD-2026'),
  makeSchool('ind_ts_jnv_rangareddy', 'Jawahar Navodaya Vidyalaya Ranga Reddy', 'Gachibowli', 'Ranga Reddy', 'Telangana', 'CBSE', 'Central Govt (JNV)', 'JNV-RR-2026'),
  makeSchool('ind_ts_tsms_warangal', 'TS Model School Hanamkonda', 'Warangal', 'Hanumakonda', 'Telangana', 'TS SSC', 'TS Model School', 'TSMS-WGL-26'),
  makeSchool('ind_ts_hps_begumpet', 'The Hyderabad Public School Begumpet', 'Hyderabad', 'Hyderabad', 'Telangana', 'ICSE', 'Public School', 'HPS-HYD-2026'),
  makeSchool('ind_ts_dps_nacharam', 'Delhi Public School Nacharam', 'Hyderabad', 'Medchal-Malkajgiri', 'Telangana', 'CBSE', 'Private', 'DPS-NAC-2026'),
  makeSchool('ind_ts_narayana_hyd', 'Narayana Olympiad School Madhapur', 'Hyderabad', 'Ranga Reddy', 'Telangana', 'TS SSC', 'Private', 'NAR-HYD-2026'),
  makeSchool('ind_ts_chaitanya_hyd', 'Sri Chaitanya Techno School Kukatpally', 'Hyderabad', 'Medchal-Malkajgiri', 'Telangana', 'TS SSC', 'Private', 'SCT-HYD-2026'),
  makeSchool('ind_ts_tswreis_karimnagar', 'TSWREIS Gurukulam School', 'Karimnagar', 'Karimnagar', 'Telangana', 'TS SSC', 'State Residential', 'TSW-KRM-2026'),
  makeSchool('ind_ts_zphs_nizamabad', 'ZPHS Dichpally (TS State Board)', 'Nizamabad', 'Nizamabad', 'Telangana', 'TS SSC', 'State Govt', 'ZP-NZB-2026'),
  makeSchool('ind_ts_inter_khammam', 'SR & BGNR Govt Junior College', 'Khammam', 'Khammam', 'Telangana', 'TS Inter (TSBIE)', 'State Govt', 'GJC-KHM-2026'),
  makeSchool('ind_ts_zphs_nalgonda', 'ZPHS Nalgonda Town', 'Nalgonda', 'Nalgonda', 'Telangana', 'TS SSC', 'State Govt', 'ZPH-NLG-2026'),
  makeSchool('ind_ts_zphs_mahbubnagar', 'Govt Model High School Mahbubnagar', 'Mahbubnagar', 'Mahbubnagar', 'Telangana', 'TS SSC', 'State Govt', 'GMH-MBN-2026'),

  // ========================
  // TAMIL NADU
  // ========================
  makeSchool('ind_tn_kvs_chennai', 'Kendriya Vidyalaya IIT Madras', 'Chennai', 'Chennai', 'Tamil Nadu', 'CBSE', 'Central Govt (KVS)', 'KV-IITM-2026'),
  makeSchool('ind_tn_psbb_chennai', 'PSBB Senior Secondary School Nungambakkam', 'Chennai', 'Chennai', 'Tamil Nadu', 'CBSE', 'Private', 'PSBB-CHN-26'),
  makeSchool('ind_tn_dav_chennai', 'D.A.V. Boys Senior Secondary School Gopalapuram', 'Chennai', 'Chennai', 'Tamil Nadu', 'CBSE', 'Private', 'DAV-CHN-2026'),
  makeSchool('ind_tn_govt_madurai', 'Sethupathi Govt Higher Secondary School', 'Madurai', 'Madurai', 'Tamil Nadu', 'Tamil Nadu (TNBSE)', 'State Govt', 'TN-MDU-2026'),
  makeSchool('ind_tn_psg_coimbatore', 'PSG Sarvajana Higher Secondary School', 'Coimbatore', 'Coimbatore', 'Tamil Nadu', 'Tamil Nadu (TNBSE)', 'State Aided', 'PSG-CBE-2026'),
  makeSchool('ind_tn_stjoseph_trichy', 'St. Josephs College Higher Secondary School', 'Tiruchirappalli', 'Tiruchirappalli', 'Tamil Nadu', 'Tamil Nadu (TNBSE)', 'State Aided', 'SJC-TRY-2026'),
  makeSchool('ind_tn_sainik_amaravathinagar', 'Sainik School Amaravathinagar', 'Udumalpet', 'Tiruppur', 'Tamil Nadu', 'CBSE', 'Sainik School', 'SSA-TN-2026'),
  makeSchool('ind_tn_salem_holycross', 'Holy Cross Matriculation HSS Salem', 'Salem', 'Salem', 'Tamil Nadu', 'Tamil Nadu (TNBSE)', 'Private', 'HC-SLM-2026'),

  // ========================
  // KARNATAKA
  // ========================
  makeSchool('ind_ka_kvs_bengaluru', 'Kendriya Vidyalaya Malleswaram', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'CBSE', 'Central Govt (KVS)', 'KV-BLR-2026'),
  makeSchool('ind_ka_nps_indiranagar', 'National Public School Indiranagar', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'CBSE', 'Private', 'NPS-IND-2026'),
  makeSchool('ind_ka_bishop_bengaluru', 'Bishop Cotton Boys School', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'ICSE', 'Private', 'BCB-BLR-2026'),
  makeSchool('ind_ka_dps_bangalore_east', 'Delhi Public School Bangalore East', 'Bengaluru', 'Bengaluru Urban', 'Karnataka', 'CBSE', 'Private', 'DPS-BLRE-26'),
  makeSchool('ind_ka_morarji_mysuru', 'Karnataka Residential Govt School (KREIS)', 'Mysuru', 'Mysuru', 'Karnataka', 'Karnataka (KSEAB)', 'State Govt', 'KREIS-MYS-26'),
  makeSchool('ind_ka_canara_mangaluru', 'Canara High School', 'Mangaluru', 'Dakshina Kannada', 'Karnataka', 'Karnataka (KSEAB)', 'State Aided', 'CAN-MNG-2026'),
  makeSchool('ind_ka_sainik_bijapur', 'Sainik School Vijayapura', 'Vijayapura', 'Vijayapura', 'Karnataka', 'CBSE', 'Sainik School', 'SSV-KA-2026'),
  makeSchool('ind_ka_kle_hubballi', 'KLE Chinmaya Vidyalaya Hubballi', 'Hubballi', 'Dharwad', 'Karnataka', 'CBSE', 'Private', 'KLE-HBL-2026'),

  // ========================
  // KERALA
  // ========================
  makeSchool('ind_kl_kvs_kochi', 'Kendriya Vidyalaya Ernakulam', 'Kochi', 'Ernakulam', 'Kerala', 'CBSE', 'Central Govt (KVS)', 'KV-EKM-2026'),
  makeSchool('ind_kl_choice_kochi', 'The Choice School Tripunithura', 'Kochi', 'Ernakulam', 'Kerala', 'CBSE', 'Private', 'CHC-COK-2026'),
  makeSchool('ind_kl_cotton_tvm', 'Cotton Hill Govt Girls HSS', 'Thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'Kerala (KBPE / DHSE)', 'State Govt', 'CH-TVM-2026'),
  makeSchool('ind_kl_loyola_tvm', 'Loyola School Sreekariyam', 'Thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'ICSE', 'Private', 'LOY-TVM-2026'),
  makeSchool('ind_kl_malabar_kozhikode', 'Govt Ganapath Model HSS', 'Kozhikode', 'Kozhikode', 'Kerala', 'Kerala (KBPE / DHSE)', 'State Govt', 'GMH-KKD-2026'),
  makeSchool('ind_kl_sainik_kazhakootam', 'Sainik School Kazhakootam', 'Thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'CBSE', 'Sainik School', 'SSK-KL-2026'),

  // ========================
  // MAHARASHTRA
  // ========================
  makeSchool('ind_mh_kvs_pune', 'Kendriya Vidyalaya Southern Command', 'Pune', 'Pune', 'Maharashtra', 'CBSE', 'Central Govt (KVS)', 'KV-PUN-2026'),
  makeSchool('ind_mh_cathedral_mumbai', 'Cathedral & John Connon School', 'Mumbai', 'Mumbai City', 'Maharashtra', 'ICSE', 'Private', 'CJC-MUM-2026'),
  makeSchool('ind_mh_bombayscottish_mumbai', 'Bombay Scottish School Mahim', 'Mumbai', 'Mumbai City', 'Maharashtra', 'ICSE', 'Private', 'BSS-MUM-2026'),
  makeSchool('ind_mh_fergusson_pune', 'Fergusson Junior College & School', 'Pune', 'Pune', 'Maharashtra', 'Maharashtra (MSBSHSE)', 'State Aided', 'FJC-PUN-2026'),
  makeSchool('ind_mh_balmohan_mumbai', 'Balmohan Vidyamandir Dadar', 'Mumbai', 'Mumbai City', 'Maharashtra', 'Maharashtra (MSBSHSE)', 'State Aided', 'BMV-MUM-2026'),
  makeSchool('ind_mh_bhavans_nagpur', 'Bharatiya Vidya Bhavans Vidya Mandir', 'Nagpur', 'Nagpur', 'Maharashtra', 'CBSE', 'Private', 'BVB-NGP-2026'),
  makeSchool('ind_mh_zp_nashik', 'Zilla Parishad High School Satpur', 'Nashik', 'Nashik', 'Maharashtra', 'Maharashtra (MSBSHSE)', 'State Govt', 'ZP-NSK-2026'),
  makeSchool('ind_mh_sainik_satara', 'Sainik School Satara', 'Satara', 'Satara', 'Maharashtra', 'CBSE', 'Sainik School', 'SSS-MH-2026'),

  // ========================
  // DELHI (NCT)
  // ========================
  makeSchool('ind_dl_dps_rkpuram', 'Delhi Public School R.K. Puram', 'New Delhi', 'South West Delhi', 'Delhi (NCT)', 'CBSE', 'Private', 'DPS-RKP-2026'),
  makeSchool('ind_dl_sanskriti_delhi', 'Sanskriti School Chanakyapuri', 'New Delhi', 'New Delhi', 'Delhi (NCT)', 'CBSE', 'Private', 'SAN-DEL-2026'),
  makeSchool('ind_dl_sose_dwarka', 'Dr. B.R. Ambedkar School of Specialised Excellence', 'New Delhi', 'South West Delhi', 'Delhi (NCT)', 'CBSE', 'Delhi Govt', 'SOSE-DEL-26'),
  makeSchool('ind_dl_kvs_andrews', 'Kendriya Vidyalaya Andrews Ganj', 'New Delhi', 'South Delhi', 'Delhi (NCT)', 'CBSE', 'Central Govt (KVS)', 'KV-AG-2026'),
  makeSchool('ind_dl_modern_barakhamba', 'Modern School Barakhamba Road', 'New Delhi', 'Central Delhi', 'Delhi (NCT)', 'CBSE', 'Private', 'MOD-DEL-2026'),
  makeSchool('ind_dl_sbv_laxminagar', 'Sarvodaya Bal Vidyalaya', 'New Delhi', 'East Delhi', 'Delhi (NCT)', 'CBSE', 'Delhi Govt', 'SBV-DEL-2026'),
  makeSchool('ind_dl_sardar_patel', 'Sardar Patel Vidyalaya Lodhi Estate', 'New Delhi', 'New Delhi', 'Delhi (NCT)', 'CBSE', 'Private', 'SPV-DEL-2026'),

  // ========================
  // UTTAR PRADESH
  // ========================
  makeSchool('ind_up_cms_lucknow', 'City Montessori School Gomti Nagar', 'Lucknow', 'Lucknow', 'Uttar Pradesh', 'ICSE', 'Private', 'CMS-LKO-2026'),
  makeSchool('ind_up_dps_noida', 'Delhi Public School Noida', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'CBSE', 'Private', 'DPS-NOI-2026'),
  makeSchool('ind_up_amity_noida', 'Amity International School Noida', 'Noida', 'Gautam Buddha Nagar', 'Uttar Pradesh', 'CBSE', 'Private', 'AIS-NOI-2026'),
  makeSchool('ind_up_chs_varanasi', 'Central Hindu Boys School (BHU)', 'Varanasi', 'Varanasi', 'Uttar Pradesh', 'CBSE', 'Central University', 'CHS-VNS-2026'),
  makeSchool('ind_up_gic_prayagraj', 'Government Inter College Prayagraj', 'Prayagraj', 'Prayagraj', 'Uttar Pradesh', 'Uttar Pradesh (UPMSP)', 'State Govt', 'GIC-PRY-2026'),
  makeSchool('ind_up_sainik_lucknow', 'UP Sainik School Lucknow', 'Lucknow', 'Lucknow', 'Uttar Pradesh', 'CBSE', 'Sainik School', 'UPSS-LKO-26'),
  makeSchool('ind_up_colvin_lucknow', 'Colvin Taluqdars College', 'Lucknow', 'Lucknow', 'Uttar Pradesh', 'ISC', 'Private Aided', 'CTC-LKO-2026'),
  makeSchool('ind_up_stpeter_agra', 'St. Peters College Agra', 'Agra', 'Agra', 'Uttar Pradesh', 'ICSE', 'Private', 'SPC-AGR-2026'),
  makeSchool('ind_up_kvs_kanpur', 'Kendriya Vidyalaya IIT Kanpur', 'Kanpur', 'Kanpur Nagar', 'Uttar Pradesh', 'CBSE', 'Central Govt (KVS)', 'KV-IITK-2026'),

  // ========================
  // GUJARAT
  // ========================
  makeSchool('ind_gj_udgam_ahmedabad', 'Udgam School for Children', 'Ahmedabad', 'Ahmedabad', 'Gujarat', 'CBSE', 'Private', 'UDG-AMD-2026'),
  makeSchool('ind_gj_stxavier_ahmedabad', 'St. Xaviers High School Loyola Hall', 'Ahmedabad', 'Ahmedabad', 'Gujarat', 'Gujarat (GSEB)', 'Private Aided', 'SXH-AMD-2026'),
  makeSchool('ind_gj_navrachana_vadodara', 'Navrachana School Sama', 'Vadodara', 'Vadodara', 'Gujarat', 'CBSE', 'Private', 'NAV-BRC-2026'),
  makeSchool('ind_gj_fountainhead_surat', 'Fountainhead School', 'Surat', 'Surat', 'Gujarat', 'IB', 'Private', 'FNT-SRT-2026'),
  makeSchool('ind_gj_sainik_balachadi', 'Sainik School Balachadi', 'Jamnagar', 'Jamnagar', 'Gujarat', 'CBSE', 'Sainik School', 'SSB-GJ-2026'),
  makeSchool('ind_gj_snk_rajkot', 'S.N. Kansagra School Rajkot', 'Rajkot', 'Rajkot', 'Gujarat', 'CBSE', 'Private', 'SNK-RJT-2026'),

  // ========================
  // RAJASTHAN
  // ========================
  makeSchool('ind_rj_mayo_ajmer', 'Mayo College Ajmer', 'Ajmer', 'Ajmer', 'Rajasthan', 'CBSE', 'Residential', 'MAYO-AJM-26'),
  makeSchool('ind_rj_maharani_jaipur', 'Maharani Gayatri Devi Girls School', 'Jaipur', 'Jaipur', 'Rajasthan', 'CBSE', 'Public School', 'MGD-JAI-2026'),
  makeSchool('ind_rj_step_jaipur', 'Step By Step School', 'Jaipur', 'Jaipur', 'Rajasthan', 'Rajasthan (RBSE)', 'Private', 'SBS-JAI-2026'),
  makeSchool('ind_rj_govt_kota', 'Govt Senior Secondary School Vigyan Nagar', 'Kota', 'Kota', 'Rajasthan', 'Rajasthan (RBSE)', 'State Govt', 'GSSS-KOT-26'),
  makeSchool('ind_rj_jnv_udaipur', 'Jawahar Navodaya Vidyalaya Mavli', 'Udaipur', 'Udaipur', 'Rajasthan', 'CBSE', 'Central Govt (JNV)', 'JNV-UDR-2026'),
  makeSchool('ind_rj_dps_jodhpur', 'Delhi Public School Jodhpur', 'Jodhpur', 'Jodhpur', 'Rajasthan', 'CBSE', 'Private', 'DPS-JDH-2026'),

  // ========================
  // WEST BENGAL
  // ========================
  makeSchool('ind_wb_southpoint_kolkata', 'South Point High School', 'Kolkata', 'Kolkata', 'West Bengal', 'West Bengal (WBBSE / WBCHSE)', 'Private', 'SPH-KOL-2026'),
  makeSchool('ind_wb_hinduschool_kolkata', 'Hindu School College Street', 'Kolkata', 'Kolkata', 'West Bengal', 'West Bengal (WBBSE / WBCHSE)', 'State Govt', 'HS-KOL-2026'),
  makeSchool('ind_wb_lamart_kolkata', 'La Martiniere for Boys', 'Kolkata', 'Kolkata', 'West Bengal', 'ISC', 'Private', 'LMB-KOL-2026'),
  makeSchool('ind_wb_narendrapur_wb', 'Ramakrishna Mission Vidyalaya Narendrapur', 'Kolkata', 'South 24 Parganas', 'West Bengal', 'West Bengal (WBBSE / WBCHSE)', 'Mission Aided', 'RKM-NRP-2026'),
  makeSchool('ind_wb_sainik_purulia', 'Sainik School Purulia', 'Purulia', 'Purulia', 'West Bengal', 'CBSE', 'Sainik School', 'SSP-WB-2026'),
  makeSchool('ind_wb_donbosco_siliguri', 'Don Bosco School Siliguri', 'Siliguri', 'Darjeeling', 'West Bengal', 'ICSE', 'Private', 'DBS-SLG-2026'),

  // ========================
  // BIHAR
  // ========================
  makeSchool('ind_br_patnacentral_patna', 'Patna Central School', 'Patna', 'Patna', 'Bihar', 'CBSE', 'Private', 'PCS-PAT-2026'),
  makeSchool('ind_br_simultala_jamui', 'Simultala Awasiya Vidyalaya', 'Simultala', 'Jamui', 'Bihar', 'Bihar (BSEB)', 'State Residential', 'SAV-JMU-2026'),
  makeSchool('ind_br_netarhat_patna', 'Miller High School Patna', 'Patna', 'Patna', 'Bihar', 'Bihar (BSEB)', 'State Govt', 'MHS-PAT-2026'),
  makeSchool('ind_br_stxaviers_patna', 'St. Xaviers High School Gandhi Maidan', 'Patna', 'Patna', 'Bihar', 'ICSE', 'Private', 'SXS-PAT-2026'),
  makeSchool('ind_br_sainik_nalanda', 'Sainik School Nalanda', 'Rajgir', 'Nalanda', 'Bihar', 'CBSE', 'Sainik School', 'SSN-BR-2026'),

  // ========================
  // MADHYA PRADESH
  // ========================
  makeSchool('ind_mp_daly_indore', 'The Daly College Indore', 'Indore', 'Indore', 'Madhya Pradesh', 'CBSE', 'Public School', 'DC-IND-2026'),
  makeSchool('ind_mp_scindia_gwalior', 'The Scindia School Fort', 'Gwalior', 'Gwalior', 'Madhya Pradesh', 'CBSE', 'Public School', 'SCN-GWL-2026'),
  makeSchool('ind_mp_cmrise_bhopal', 'CM Rise Govt Model HSS TT Nagar', 'Bhopal', 'Bhopal', 'Madhya Pradesh', 'Madhya Pradesh (MPBSE)', 'State Govt', 'CMR-BPL-2026'),
  makeSchool('ind_mp_kvs_jabalpur', 'Kendriya Vidyalaya No.1 GCF', 'Jabalpur', 'Jabalpur', 'Madhya Pradesh', 'CBSE', 'Central Govt (KVS)', 'KV-JBP-2026'),
  makeSchool('ind_mp_sainik_rewa', 'Sainik School Rewa', 'Rewa', 'Rewa', 'Madhya Pradesh', 'CBSE', 'Sainik School', 'SSR-MP-2026'),

  // ========================
  // PUNJAB & CHANDIGARH
  // ========================
  makeSchool('ind_pb_yps_patiala', 'Yadavindra Public School Patiala', 'Patiala', 'Patiala', 'Punjab', 'ICSE', 'Public School', 'YPS-PTA-2026'),
  makeSchool('ind_pb_bcm_ludhiana', 'BCM Arya Model Senior Secondary School', 'Ludhiana', 'Ludhiana', 'Punjab', 'CBSE', 'Private', 'BCM-LDH-2026'),
  makeSchool('ind_pb_meritorious_amritsar', 'School of Eminence Amritsar', 'Amritsar', 'Amritsar', 'Punjab', 'Punjab (PSEB)', 'State Govt', 'SOE-ASR-2026'),
  makeSchool('ind_pb_sainik_kapurthala', 'Sainik School Kapurthala', 'Kapurthala', 'Kapurthala', 'Punjab', 'CBSE', 'Sainik School', 'SSK-PB-2026'),
  makeSchool('ind_ch_bhavan_chandigarh', 'Bhavan Vidyalaya Sector 27', 'Chandigarh', 'Chandigarh', 'Chandigarh', 'CBSE', 'Private', 'BV-CHD-2026'),
  makeSchool('ind_ch_gmsss_chandigarh', 'Govt Model Senior Secondary School Sector 16', 'Chandigarh', 'Chandigarh', 'Chandigarh', 'CBSE', 'UT Govt', 'GMSSS-16-26'),

  // ========================
  // HARYANA & ODISHA
  // ========================
  makeSchool('ind_hr_shriram_gurugram', 'The Shri Ram School Aravali', 'Gurugram', 'Gurugram', 'Haryana', 'ICSE', 'Private', 'TSRS-GGN-26'),
  makeSchool('ind_hr_dps_faridabad', 'Delhi Public School Faridabad', 'Faridabad', 'Faridabad', 'Haryana', 'CBSE', 'Private', 'DPS-FBD-2026'),
  makeSchool('ind_hr_sainik_kunjpura', 'Sainik School Kunjpura', 'Karnal', 'Karnal', 'Haryana', 'CBSE', 'Sainik School', 'SSK-HR-2026'),
  makeSchool('ind_hr_aars_rohtak', 'Govt Model Sanskriti Sr Sec School', 'Rohtak', 'Rohtak', 'Haryana', 'Haryana (HBSE)', 'State Govt', 'GMSS-RTK-26'),
  makeSchool('ind_od_sai_bhubaneswar', 'SAI International School', 'Bhubaneswar', 'Khordha', 'Odisha', 'CBSE', 'Private', 'SAI-BBSR-26'),
  makeSchool('ind_od_ravenshaw_cuttack', 'Ravenshaw Collegiate School', 'Cuttack', 'Cuttack', 'Odisha', 'Odisha (BSE / CHSE)', 'State Govt', 'RCS-CTC-2026'),
  makeSchool('ind_od_oav_puri', 'Odisha Adarsha Vidyalaya', 'Puri', 'Puri', 'Odisha', 'CBSE', 'State Model', 'OAV-PRI-2026'),
  makeSchool('ind_od_sainik_bhubaneswar', 'Sainik School Bhubaneswar', 'Bhubaneswar', 'Khordha', 'Odisha', 'CBSE', 'Sainik School', 'SSB-OD-2026'),

  // ========================
  // ASSAM & NORTH-EAST STATES
  // ========================
  makeSchool('ind_as_cotton_guwahati', 'Cotton Collegiate Govt HS School', 'Guwahati', 'Kamrup Metro', 'Assam', 'Assam (SEBA / AHSEC)', 'State Govt', 'CCG-GHY-2026'),
  makeSchool('ind_as_dps_guwahati', 'Delhi Public School Guwahati', 'Guwahati', 'Kamrup Metro', 'Assam', 'CBSE', 'Private', 'DPS-GHY-2026'),
  makeSchool('ind_as_sainik_goalpara', 'Sainik School Goalpara', 'Goalpara', 'Goalpara', 'Assam', 'CBSE', 'Sainik School', 'SSG-AS-2026'),
  makeSchool('ind_tr_shishu_agartala', 'Umakanta Academy', 'Agartala', 'West Tripura', 'Tripura', 'Tripura (TBSE)', 'State Govt', 'UKA-AGT-2026'),
  makeSchool('ind_tr_kvs_agartala', 'Kendriya Vidyalaya ONGC Agartala', 'Agartala', 'West Tripura', 'Tripura', 'CBSE', 'Central Govt (KVS)', 'KV-AGT-2026'),
  makeSchool('ind_mn_johnstone_imphal', 'Johnstone Higher Secondary School', 'Imphal', 'Imphal West', 'Manipur', 'Manipur (BOSEM / COHSEM)', 'State Govt', 'JHS-IMP-2026'),
  makeSchool('ind_mn_sainik_imphal', 'Sainik School Imphal', 'Imphal', 'Imphal East', 'Manipur', 'CBSE', 'Sainik School', 'SSI-MN-2026'),
  makeSchool('ind_ml_stantony_shillong', 'St. Anthonys Higher Secondary School', 'Shillong', 'East Khasi Hills', 'Meghalaya', 'Meghalaya (MBOSE)', 'Mission Aided', 'SAH-SHL-2026'),
  makeSchool('ind_ml_pinewood_shillong', 'Pine Mount School Shillong', 'Shillong', 'East Khasi Hills', 'Meghalaya', 'ICSE', 'State Govt', 'PMS-SHL-2026'),
  makeSchool('ind_nl_baptist_kohima', 'Baptist High Kohima', 'Kohima', 'Kohima', 'Nagaland', 'Nagaland (NBSE)', 'Private', 'BHK-KHM-2026'),
  makeSchool('ind_nl_sainik_punglwa', 'Sainik School Punglwa', 'Peren', 'Peren', 'Nagaland', 'CBSE', 'Sainik School', 'SSP-NL-2026'),
  makeSchool('ind_mz_govt_aizawl', 'Govt Mizo High School', 'Aizawl', 'Aizawl', 'Mizoram', 'Mizoram (MBSE)', 'State Govt', 'GMH-AJL-2026'),
  makeSchool('ind_mz_sainik_chhingchhip', 'Sainik School Chhingchhip', 'Serchhip', 'Serchhip', 'Mizoram', 'CBSE', 'Sainik School', 'SSC-MZ-2026'),
  makeSchool('ind_ar_vkvidyalaya_itanagar', 'Vivekananda Kendra Vidyalaya Itanagar', 'Itanagar', 'Papum Pare', 'Arunachal Pradesh', 'CBSE', 'Mission School', 'VKV-ITN-2026'),
  makeSchool('ind_ar_govt_pasighat', 'IGJ Govt Higher Secondary School', 'Pasighat', 'East Siang', 'Arunachal Pradesh', 'Arunachal Pradesh (SCERT)', 'State Govt', 'IGJ-PSG-2026'),
  makeSchool('ind_sk_tna_gangtok', 'Tashi Namgyal Academy', 'Gangtok', 'Gangtok', 'Sikkim', 'ICSE', 'State Public', 'TNA-GTK-2026'),
  makeSchool('ind_sk_govt_gangtok', 'Sir Tashi Namgyal Sr Sec School', 'Gangtok', 'Gangtok', 'Sikkim', 'Sikkim (SBSE)', 'State Govt', 'STN-GTK-2026'),

  // ========================
  // JHARKHAND, CHHATTISGARH, UTTARAKHAND, HIMACHAL, GOA, J&K, LADAKH, UTs
  // ========================
  makeSchool('ind_jh_netarhat_latehar', 'Netarhat Residential School', 'Netarhat', 'Latehar', 'Jharkhand', 'Jharkhand (JAC)', 'State Residential', 'NRS-JH-2026'),
  makeSchool('ind_jh_dps_ranchi', 'Delhi Public School Ranchi', 'Ranchi', 'Ranchi', 'Jharkhand', 'CBSE', 'Private', 'DPS-RNC-2026'),
  makeSchool('ind_jh_loyola_jamshedpur', 'Loyola School Jamshedpur', 'Jamshedpur', 'East Singhbhum', 'Jharkhand', 'ISC', 'Private', 'LOY-JSR-2026'),
  makeSchool('ind_cg_rajkumar_raipur', 'The Rajkumar College Raipur', 'Raipur', 'Raipur', 'Chhattisgarh', 'CBSE', 'Public School', 'RKC-RPR-2026'),
  makeSchool('ind_cg_swamiatmanand_raipur', 'Swami Atmanand Govt English Medium School', 'Raipur', 'Raipur', 'Chhattisgarh', 'Chhattisgarh (CGBSE)', 'State Govt', 'SAGES-RPR-26'),
  makeSchool('ind_uk_doon_dehradun', 'The Doon School', 'Dehradun', 'Dehradun', 'Uttarakhand', 'ISC', 'Public School', 'DOON-DDN-26'),
  makeSchool('ind_uk_kvs_haldwani', 'Kendriya Vidyalaya Haldwani', 'Haldwani', 'Nainital', 'Uttarakhand', 'CBSE', 'Central Govt (KVS)', 'KV-HDW-2026'),
  makeSchool('ind_uk_gic_almora', 'Govt Inter College Almora', 'Almora', 'Almora', 'Uttarakhand', 'Uttarakhand (UBSE)', 'State Govt', 'GIC-ALM-2026'),
  makeSchool('ind_hp_bishop_shimla', 'Bishop Cotton School Shimla', 'Shimla', 'Shimla', 'Himachal Pradesh', 'ICSE', 'Public School', 'BCS-SML-2026'),
  makeSchool('ind_hp_govt_dharamshala', 'Govt Senior Secondary School Dharamshala', 'Dharamshala', 'Kangra', 'Himachal Pradesh', 'Himachal Pradesh (HPBOSE)', 'State Govt', 'GSSS-DHM-26'),
  makeSchool('ind_ga_sharada_panaji', 'Sharada Mandir School Miramar', 'Panaji', 'North Goa', 'Goa', 'ICSE', 'Private', 'SMS-GOA-2026'),
  makeSchool('ind_ga_peoples_panaji', 'Peoples High School Mala', 'Panaji', 'North Goa', 'Goa', 'Goa (GBSHSE)', 'State Aided', 'PHS-GOA-2026'),
  makeSchool('ind_jk_burnhall_srinagar', 'Tyndale Biscoe & Mallinson School', 'Srinagar', 'Srinagar', 'Jammu & Kashmir', 'Jammu & Kashmir (JKBOSE)', 'Private', 'TBS-SGR-2026'),
  makeSchool('ind_jk_kvs_jammu', 'Kendriya Vidyalaya No.1 Gandhi Nagar', 'Jammu', 'Jammu', 'Jammu & Kashmir', 'CBSE', 'Central Govt (KVS)', 'KV-JMU-2026'),
  makeSchool('ind_la_lamdon_leh', 'Lamdon Model Senior Secondary School', 'Leh', 'Leh', 'Ladakh', 'CBSE', 'Community School', 'LMS-LEH-2026'),
  makeSchool('ind_la_jnv_kargil', 'Jawahar Navodaya Vidyalaya Kargil', 'Kargil', 'Kargil', 'Ladakh', 'CBSE', 'Central Govt (JNV)', 'JNV-KGL-2026'),
  makeSchool('ind_py_petit_puducherry', 'Petit Seminaire Higher Secondary School', 'Puducherry', 'Puducherry', 'Puducherry', 'Tamil Nadu (TNBSE)', 'UT Aided', 'PSH-PY-2026'),
  makeSchool('ind_py_kvs_puducherry', 'Kendriya Vidyalaya No.1 JIPMER', 'Puducherry', 'Puducherry', 'Puducherry', 'CBSE', 'Central Govt (KVS)', 'KV-PY-2026'),
  makeSchool('ind_an_carmel_portblair', 'Carmel Senior Secondary School', 'Sri Vijaya Puram', 'South Andaman', 'Andaman & Nicobar Islands', 'CBSE', 'Private', 'CSS-AN-2026'),
  makeSchool('ind_dn_kvs_silvassa', 'Kendriya Vidyalaya Silvassa', 'Silvassa', 'Dadra & Nagar Haveli', 'Dadra & Nagar Haveli and Daman & Diu', 'CBSE', 'Central Govt (KVS)', 'KV-SLV-2026'),
  makeSchool('ind_ld_govt_kavaratti', 'Govt Senior Secondary School Kavaratti', 'Kavaratti', 'Lakshadweep', 'Lakshadweep', 'CBSE', 'UT Govt', 'GSSS-LD-2026'),
];
