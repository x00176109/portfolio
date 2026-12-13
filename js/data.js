/* =========================================================================
   PORTFOLIO CONTENT
   -------------------------------------------------------------------------
   The page builds the Education, Projects and Gallery sections from these
   arrays at load time (dynamic content), so adding a grade, a project or a
   photo means editing one list here. Experience, Skills, Achievements and
   Hobbies are written directly in index.html.
   ========================================================================= */

const PROFILE = {
  name: "Kyle Goucher",
  discipline: "Cloud Computing Student · TU Dublin",
  tagline: "Final-year Cloud Computing student with hands-on AWS, Docker and Linux experience, and years of leading a team on site.",
  roles: ["Cloud computing student", "AWS · Docker · Linux", "Data visualisation in Tableau", "Team leader on site since 2018"],
  location: "Clondalkin, Dublin 22",
  email: "kylegouchercapocci@gmail.com",
  phone: "",                                    // left empty on purpose: hidden from the site
  linkedin: "https://www.linkedin.com/in/kyle-capocci-0b0a783b4",
  tableau: "https://public.tableau.com/app/profile/kyle.goucher",
  github: "x00176109",                          // GitHub username (used for the live repo feed)
  cvFile: "assets/Kyle-Goucher-CV.pdf",
  availability: "Final year · open to roles in the IT industry"
};

/* Grades: give a percentage (grade) and the official alpha grade.
   grade: null + alpha → pass/fail module, left out of the average.
   grade: null, no alpha → module still in progress.
   modules: [] → shows "results to be added". */
const EDUCATION = [
  {
    year: "Year 4",
    title: "BSc (Hons) in Cloud Computing",
    institution: "Technological University Dublin",
    dates: "2026 – 2027",
    note: "Year 4 credits and results are released in 2027.",
    modules: [
      // credits: null shows "—" until they are released; term shows under the status.
      { name: "Cloud Final Project", code: "PROJH1013", credits: null, grade: null, term: "Sept–Dec 2026" },
      { name: "Private Cloud Architecture", code: "CLCOH4000", credits: null, grade: null, term: "Sept–Dec 2026" },
      { name: "Enterprise Performance Architecture", code: "ENAPH4002", credits: null, grade: null, term: "Sept–Dec 2026" },
      { name: "Ethics and IT/Data Governance", code: "ETHCH4003", credits: null, grade: null, term: "Sept–Dec 2026" },
      { name: "Data Visualisation", code: "IMDEH4001", credits: null, grade: null, term: "Sept–Dec 2026" },
      { name: "Systems Operations & Developing on the Public Cloud", code: "COMPH4006", credits: null, grade: null, term: "Jan–May 2027" }
    ]
  },
  {
    year: "Year 3",
    title: "BSc (Hons) in Cloud Computing",
    institution: "Technological University Dublin",
    dates: "2025 – 2026",
    // Official figures from the student record
    gpa: 3.4,
    progression: "Pass Progress",
    creditsEarned: "60 / 60",
    modules: [
      { name: "Operating Systems", code: "OPSYH3003", credits: 5, grade: 70, alpha: "A3" },
      { name: "Big Data Technologies", code: "DBASH3001", credits: 5, grade: 53, alpha: "C1" },
      { name: "Public Cloud Architecting", code: "COMP3041", credits: 10, grade: 70, alpha: "A3" },
      { name: "Digital Transformation", code: "CRDDH1200", credits: 5, grade: 80, alpha: "A1" },
      { name: "Advanced Routing & Switching", code: "NETWH3002", credits: 5, grade: 69, alpha: "B1" },
      { name: "Experiential Learning (On-Campus Internship)", code: "EXLEH3035", credits: 30, grade: null, alpha: "PS" }
    ]
  },
  {
    year: "Year 2",
    title: "BSc (Hons) in Cloud Computing",
    institution: "Technological University Dublin",
    dates: "2023 – 2024",
    // From the TU865 programme page. passed: true = shown as Passed (grades held on the old student system).
    modules: [
      { name: "Cloud Computing", credits: null, passed: true },
      { name: "Artificial Intelligence", credits: null, passed: true },
      { name: "IT System Management", credits: null, passed: true },
      { name: "Project (Hospital Waiting Room Sensor Website)", credits: null, passed: true },
      { name: "Databases", credits: null, passed: true },
      { name: "Cyber Security", credits: null, passed: true }
    ]
  },
  {
    year: "Year 1",
    title: "BSc (Hons) in Cloud Computing",
    institution: "Technological University Dublin",
    dates: "2022 – 2023",
    modules: [
      { name: "Infrastructure (Computer Architecture, OS and Network Fundamentals)", credits: null, passed: true },
      { name: "The Nature of Enterprise Computing", credits: null, passed: true },
      { name: "Discrete Mathematics, Statistics and Probability", credits: null, passed: true },
      { name: "Software Development", credits: null, passed: true },
      { name: "Web User Experience and Database Design", credits: null, passed: true },
      { name: "Critical Skills Development", credits: null, passed: true },
      { name: "Social Media Communications", credits: null, passed: true }
    ]
  }
];

/* year: 2, 3 or 4, or "personal" (used by the filter buttons).
   Optional: image + imageAlt (diagram/screenshot), steps (list),
   embed (live iframe URL shown in the pop-up), demo, repo. */
const PROJECTS = [
  {
    title: "US Mass Shootings Dashboard",
    year: 4,
    summary: "An interactive Tableau dashboard covering 162 public mass shootings in the US from 1982 to 2026.",
    details: "Built in Tableau using data from Mother Jones. Clicking a state or weapon type filters every chart on the dashboard, so you can explore patterns by place and weapon for yourself. It has separate desktop and phone layouts so it stays usable on any screen, and it is published on Tableau Public. Try it live below.",
    thumb: "https://public.tableau.com/thumb/views/USMassShootingsDashboard/Dashboard1",
    embed: "https://public.tableau.com/views/USMassShootingsDashboard/Dashboard1?:showVizHome=no&:embed=true&:toolbar=yes&:tabs=no",
    tech: ["Tableau", "Tableau Public", "Data Visualisation", "Responsive layouts"],
    repo: "",
    demo: "https://public.tableau.com/app/profile/kyle.goucher/viz/USMassShootingsDashboard/Dashboard1"
  },
  {
    title: "Hyper-V Failover Cluster",
    year: 4,                                    // finished December 2026
    summary: "A highly available Hyper-V failover cluster on Windows Server 2022 with shared iSCSI storage, tested with planned and unplanned failover.",
    details: "Finished in December 2026. We built a two-node failover cluster so that a virtual machine stays available even if one physical host goes down. Two Windows Server 2022 Hyper-V hosts are joined to the CompPrivate domain, which runs on a separate domain controller and DNS server. A dedicated 10.10.0.0/16 storage network connects each host to a SAN that serves iSCSI targets for the witness disk and the data disk. Both hosts use an external virtual switch with the same name (ExtvSwitch) so the VM keeps its network connection on whichever node it runs on.",
    image: "assets/hyperv-cluster-topology.png",
    imageAlt: "Network topology: SAN with iSCSI witness and data disks connected over a 10.10.0.0/16 storage switch to two Windows Server 2022 Hyper-V hosts, which share VM 1 and connect through ExtvSwitch to a LAN switch with the CompPrivate domain controller and DNS server.",
    steps: [
      "Connected both physical hosts to the LAN and the iSCSI storage network",
      "Installed the Hyper-V and Failover Clustering roles on both hosts",
      "Created an external virtual switch with the same name on each node",
      "Ran the cluster validation wizard to check the configuration",
      "Created the cluster, with the iSCSI witness disk as quorum",
      "Added the data disk as a Cluster Shared Volume (CSV) for VM storage",
      "Created a highly available VM and installed its guest OS",
      "Tested a planned failover (live migration) and an unplanned failover (host shut down)"
    ],
    tech: ["Windows Server 2022", "Hyper-V", "Failover Clustering", "iSCSI SAN", "CSV", "Active Directory", "DNS"],
    repo: "",
    demo: ""
  },
  {
    title: "Virtualised Storage Assessment: TrueNAS vs Rockstor",
    year: 4,                                    // Private Cloud module, November 2026
    summary: "Ran TrueNAS and Rockstor as VirtualBox VMs, tested them side by side for a small software company, and recommended TrueNAS.",
    details: "Private Cloud module, November 2026. I built TrueNAS Community Edition and Rockstor as VirtualBox VMs on one laptop, gave each four 10 GB data disks, and tested them from a Windows client and an Ubuntu client over a host-only network. Rockstor was faster in every file-sharing test (about four times faster for NFS writes) and used far less memory. TrueNAS did better on what the company needed. It served iSCSI block storage, kept its shares online when a disk failed and rebuilt the replacement in 19 seconds, let users restore their own files from snapshots, and offered two-factor login and per-dataset encryption. Rockstor's pool went offline after a single disk failure and only came back with commands in the root shell. I recommended TrueNAS, and suggested mirrored vdevs if its write speed ever became a problem.",
    thumb: "assets/gallery/truenas-dashboard.jpg",
    image: "assets/gallery/truenas-resilver.jpg",
    imageAlt: "zpool status output: TNpool online after a replacement disk was resilvered, 1.24G in 19 seconds with 0 errors.",
    steps: [
      "Ruled out OpenFiler (discontinued) and PetaSAN (needs a multi-node cluster) before testing",
      "Built both VMs to the same spec: TrueNAS on RAIDZ2, Rockstor on Btrfs raid10",
      "Set up the same users, private and group SMB shares and an NFS share on each, then tested access from Windows and Ubuntu",
      "Benchmarked NFS with fio and SMB with CrystalDiskMark, and timed a 1 GB file copy",
      "Tested iSCSI with CHAP, snapshot recovery after a simulated ransomware attack, compression, encryption and a pulled disk",
      "Added a fifth disk to each pool while it stayed online",
      "Wrote up the results in a 1,459-word report with screenshots and recorded a screencast of the setup"
    ],
    tech: ["TrueNAS", "Rockstor", "VirtualBox", "ZFS", "Btrfs", "iSCSI", "NFS", "SMB", "fio"],
    repo: "",
    demo: ""
  },
  {
    title: "AWS Cloud Architecture",
    year: 3,
    summary: "Designed AWS architectures layer by layer, from storage and compute up to serverless, data and disaster recovery.",
    details: "Public Cloud Architecting module (A3, 10 credits). I learned to design a full AWS setup one layer at a time and to choose the right services for each layer. The module covered twelve layers, listed below, and was assessed through lab activities, an online quiz and a practical skills evaluation.",
    stepsTitle: "Layers covered",
    stepsAsTags: true,
    steps: [
      "Storage", "Compute", "Database", "Networking", "Security", "Scaling",
      "Automation", "Caching", "Decoupling", "Serverless", "Data", "Disaster recovery"
    ],
    tech: ["AWS", "Cloud architecture", "AWS Academy"],
    repo: "",
    demo: ""
  },
  {
    title: "Multi-VLAN Network with ISP Uplink",
    year: 3,
    summary: "A Cisco Packet Tracer network with three VLANs across three switches, routed through a 1941 router with a serial link to an ISP.",
    details: "Advanced Routing & Switching CA. I built the network in Cisco Packet Tracer with three 2960 switches and six PCs split across VLAN 10, VLAN 20 and VLAN 30 (172.17.10.0/24, 172.17.20.0/24 and 172.17.30.0/24). S2 and S3 connect to S1 over trunk links, and S1 connects to router R1 on Gig0/0. R1 then connects to the ISP router (200.2.2.18) over a serial link on s0/0/0.",
    image: "assets/cisco-vlan-topology.png",
    imageAlt: "Packet Tracer topology: router R1 linked by serial to an ISP router at 200.2.2.18 and by Gig0/0 to switch S1, which trunks to switches S2 and S3. Each of S2 and S3 has three PCs, one in each of VLAN 10, 20 and 30 on 172.17.x.0/24.",
    steps: [
      "Planned the addressing: one /24 subnet for each of VLAN 10, 20 and 30",
      "Created the VLANs and assigned each PC's access port on S2 and S3",
      "Configured trunk links from S2 and S3 to S1, and from S1 up to R1",
      "Configured R1 to route between the VLANs and out to the ISP over the serial link",
      "Tested connectivity between PCs in different VLANs and out to the ISP"
    ],
    tech: ["Cisco Packet Tracer", "VLANs", "Trunking", "Inter-VLAN routing", "Cisco IOS"],
    repo: "",
    demo: ""
  },
  {
    title: "Applegreen Unified Operations Platform",
    year: 3,
    summary: "A group proposal for AI-driven monitoring across Applegreen's 120+ sites, presented for the Applegreen IT Business Challenge.",
    details: "Our team of four designed a platform to catch IT problems at Applegreen's 120+ sites before they hit customers. Data from tills, fuel pumps, payments, stock systems and network devices flows into Azure Data Lake. Datadog watches it in real time, Azure Machine Learning spots anomalies and forecasts fuel, stock and demand, ServiceNow opens and escalates tickets automatically, and Power BI shows site health to managers. Failed services restart on their own, and anything left unresolved goes from first-line support to engineers to specialists. I presented scalability and future features: how cloud infrastructure lets Applegreen open new sites without redesigning its systems, and how central management, remote updates and built-in security keep the IT simpler to run as the business grows.",
    image: "assets/applegreen-platform.jpg",
    imageAlt: "Applegreen Unified Operations Platform diagram: data from 120+ sites feeds Datadog monitoring, Azure Machine Learning, ServiceNow and Power BI, all built on Azure Data Lake, with outcomes such as proactive issue detection and reduced downtime.",
    stepsTitle: "How the team split the work",
    steps: [
      "Introduction and the proposed idea (Odhran)",
      "Tool analysis: Datadog, Azure ML, ServiceNow, Power BI and Azure Data Lake (Hassan)",
      "Proactive monitoring design: metrics, severity levels, automated fixes and escalation (Jesse)",
      "Scalability and future features: cloud scaling, central management and security (Kyle)"
    ],
    tech: ["Azure Data Lake", "Azure Machine Learning", "Datadog", "ServiceNow", "Power BI", "Teamwork"],
    repo: "",
    demo: ""
  },
  {
    title: "Hospital Waiting Room Sensor Website",
    year: 2,
    summary: "A website and database showing live sensor readings from a hospital waiting room, with MQTT moving the data between them.",
    details: "Second-year project, June 2024. I designed and built a website and database that showed live readings from sensors in a hospital waiting room. MQTT published and subscribed the data between the database and the site, so the page stayed current. I designed the database schema to link patients, locations (room, ward and floor), timestamped events, check-ins and patient records, and managed the code in a GitHub repository.",
    image: "assets/patient-tracking-schema.jpg",
    imageAlt: "Database schema with five tables: patient, location, location_events, check_in and pat_records, linked by pat_id, location_id and check_in_id.",
    steps: [
      "Designed the database schema: patient, location, location_events, check_in and pat_records",
      "Set up the database tables and relationships",
      "Used MQTT to publish and subscribe sensor data between the database and the site",
      "Designed and built the web pages to display the live readings",
      "Managed the code in a GitHub repository"
    ],
    tech: ["MQTT", "Database design", "HTML", "CSS", "GitHub", "VS Code"],
    repo: "",
    demo: ""
  }
];

/* Photo gallery. Put photos in assets/gallery/ and list them here.
   category is used for the filter buttons. Landscape photos look best. */
const GALLERY = [
  // More photos can go here, e.g.
  // { src: "assets/gallery/aws-jam-day.jpg", caption: "AWS Jam Day at TU Dublin", category: "College" },
  { src: "https://public.tableau.com/static/images/US/USMassShootingsDashboard/Dashboard1/1.png", caption: "US mass shootings dashboard on Tableau Public", category: "Projects" },
  { src: "assets/gallery/truenas-dashboard.jpg", caption: "TrueNAS Community Edition 25.10 running as a VirtualBox VM", category: "Projects" },
  { src: "assets/gallery/rockstor-dashboard.jpg", caption: "Rockstor 5.1 dashboard on openSUSE Leap", category: "Projects" },
  { src: "assets/gallery/truenas-resilver.jpg", caption: "TrueNAS rebuilt a failed disk in 19 seconds with no errors", category: "Projects" },
  { src: "assets/gallery/rockstor-pool-unmounted.jpg", caption: "Rockstor's pool unmounted after one disk was removed", category: "Projects" },
  { src: "assets/hyperv-cluster-topology.png", caption: "Hyper-V failover cluster topology", category: "Projects" },
  { src: "assets/applegreen-platform.jpg", caption: "Applegreen challenge: the unified operations platform", category: "Projects" },
  { src: "assets/applegreen-flow.jpg", caption: "Applegreen challenge: how alerts flow from sites to the support team", category: "Projects" },
  { src: "assets/cisco-vlan-topology.png", caption: "Three-VLAN Cisco network with an ISP uplink", category: "Projects" },
  { src: "assets/patient-tracking-schema.jpg", caption: "Database schema for the hospital sensor website", category: "Projects" },
  { src: "assets/gallery/golf-day.jpg", caption: "Golfing with my grandad at Newlands Golf Club", category: "Hobbies" },
  { src: "assets/gallery/roof-membrane-battens.jpg", caption: "A pitched roof in progress: breathable membrane and battens ready for slate", category: "Work" },
  { src: "assets/gallery/roof-slate-lead-valley.jpg", caption: "Laying natural slate above a lead valley", category: "Work" },
  { src: "assets/gallery/roof-slate-finished.jpg", caption: "Natural slate going on, with the next section battened and ready", category: "Work" },
  { src: "assets/gallery/roof-flat-felt.jpg", caption: "A flat roof finished in mineral felt", category: "Work" }
];
