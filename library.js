/* Publication library: the official documents each organization publishes, beyond the main rulebook.
   Every entry is a summary in our own words with a link to the official source. We never copy or host the
   documents themselves (reproduction permission is "Not confirmed" for all of them).
   Sources were checked on the organizations' own websites; "verified" is the date each one was last checked.
   A one-time purchase in the iPhone app (pay.js); "coming soon" on the website. #/library/preview unlocks it on one phone for testing. */
(function () {
  "use strict";

  const V = "2026-12-03"; // last verified

  const CATS = [
    { id: "rules", ico: "📕", name: "Rulebooks", blurb: "International and regional regulations" },
    { id: "grades", ico: "🎓", name: "Grade exams", blurb: "Grades, diplomas and teacher exams" },
    { id: "judging", ico: "⚖️", name: "Judging", blurb: "Adjudicator and examiner qualifications" },
    { id: "scoring", ico: "🔢", name: "Scoring", blurb: "Points, rankings, ties and recalls" },
    { id: "music", ico: "🎵", name: "Music & dances", blurb: "Tempos, bars, set dances and céilí books" },
    { id: "champs", ico: "🏆", name: "Championships", blurb: "Worlds, Nationals and Oireachtasaí" },
    { id: "costume", ico: "👗", name: "Costume", blurb: "Dresses, socks, wigs and shoes" },
    { id: "ethics", ico: "🛡️", name: "Safeguarding", blurb: "Conduct, child protection and complaints" },
    { id: "updates", ico: "🔔", name: "Changes", blurb: "Rule changes and effective dates" }
  ];

  const ORGS = [
    { id: "clrg", name: "CLRG" },
    { id: "comhdhail", name: "An Chomhdháil" },
    { id: "wida", name: "WIDA" },
    { id: "crn", name: "CRN" },
    { id: "crdm", name: "CRDM" }
  ];

  const ACCESS = { public: "Public", members: "Members only", paid: "Sold by the organization", notonline: "Not online" };
  const STATUS = { current: "Current", upcoming: "Coming into force", past: "Past event", superseded: "Superseded", unpublished: "Not published yet" };

  const C = "https://www.clrg.ie/wp-content/uploads/";
  const CR = "https://www.crdm.ie/wp-content/uploads/2019/08/";
  const W = "https://www.irish.dance/";
  const AC = "https://web.irishdancingorg.com/index.php/";

  // cats: the categories a document shows in (first one is its home). Summaries are our own words.
  const DOCS = [
    // ---------- CLRG ----------
    { id: "clrg-rulebook", org: "clrg", cats: ["rules", "costume"], title: "CLRG Rulebook", type: "Rulebook", audience: "Teachers and adjudicators", version: "V6", effective: "September 2026", status: "current", access: "public", priority: "High",
      url: C + "2026/09/CLRG_Rules_V6_Sept26.pdf", src: "https://www.clrg.ie/rules-committee/",
      summary: "The worldwide rules every CLRG teacher and adjudicator works under. It does not set the grade levels or moving-up rules for local feiseanna: those come from each regional council.",
      points: ["Questions about the rules go to the Rules Committee chairperson.", "Grey areas are reported to the full CLRG membership."] },
    { id: "clrg-regional", org: "clrg", cats: ["rules"], title: "Rules for Regional Councils", type: "Governance", audience: "Regional councils", version: "2022", effective: "2022", status: "current", access: "public", priority: "Medium",
      url: C + "2025/03/CLRG_Rules_RegionalCouncils_22.pdf", src: "https://www.clrg.ie/rules-committee/",
      summary: "How CLRG's regional councils (like IDTANA's regions in North America) must be run. Useful for understanding why feis rules differ from one region to the next." },
    { id: "clrg-grades", org: "clrg", cats: ["grades"], title: "Grade Examination Syllabus", type: "Examination", audience: "Dancers and teachers", version: "V2", effective: "1 September 2026", status: "current", access: "public", priority: "High",
      url: C + "2026/08/Grades_Syllabus_V2_Sept26-1.pdf", src: "https://www.clrg.ie/grade-exams/",
      summary: "What a dancer dances and needs to know at each grade exam. Each dancer is examined on their own and gets a written report.",
      points: ["An optional Preliminary grade, then Grades 1 to 10, taken in order.", "Up to three grades in a row at one exam, then a three-month wait before the next.", "Only basic steps in the Preliminary grade and Grades 1 to 3.", "An oral Irish test is part of Grades 1 to 6 in Ireland.", "Earlier reports must be brought to each exam."],
      ref: "Sections 1 and 7 to 16" },
    { id: "clrg-gradeproc", org: "clrg", cats: ["grades"], title: "Grade Exam Procedures and Rules", type: "Procedure", audience: "Teachers", version: "V1", effective: "September 2026", status: "current", access: "public", priority: "Medium",
      url: C + "2026/08/Grades_Procedure_V1_Sept26.pdf", src: "https://www.clrg.ie/grade-exams/",
      summary: "How a teacher books a grade exam session.",
      points: ["A registered TCRG or ADCRG applies at least 8 weeks before the exam date.", "Exam paperwork is requested at least 3 weeks before.", "Results come back through the teacher. CLRG charges 5 euro per grade taken."] },
    { id: "clrg-ard", org: "clrg", cats: ["grades", "updates"], title: "Árd Dioplóma Damhsa Syllabus", type: "Examination", audience: "Dancers 16 and over", version: "1", effective: "1 January 2027", status: "upcoming", access: "public", priority: "Medium",
      url: C + "2026/10/Ard-Dioploma-Damhsa-Syllabus.pdf", src: "https://www.clrg.ie/grade-exams/",
      summary: "A new optional top diploma for dancers who have finished Grades 1 to 10, whether or not they want to become a teacher.",
      points: ["Open from age 16, after Grades 1 to 10 (or Grades 11 and 12).", "Includes advanced soft and hard shoe steps, two traditional sets and a modern set.", "Also a dance that shows off the dancer's own strengths."] },
    { id: "clrg-tcrg", org: "clrg", cats: ["grades", "updates"], title: "TCRG Teacher Exam Syllabus", type: "Qualification", audience: "Future teachers", version: "V1", effective: "1 January 2027", status: "upcoming", access: "public", priority: "Medium",
      url: C + "2026/06/TCRGSyllabus_V1_Jan27.pdf", src: "https://www.clrg.ie/tmrf-tcrg-exams/",
      summary: "The exam to become a CLRG dance teacher (TCRG).",
      points: ["Open from age 20, with a recommendation from a registered teacher or adjudicator.", "From 1 January 2027, proof of Grades 1 to 10 must be sent with the application.", "Six sections: step dancing, céilí (written), teaching céilí, teaching step dancing, music (written) and oral Irish (optional outside Ireland)."],
      ref: "Section 1, Qualifications for Entry" },
    { id: "clrg-tmrf", org: "clrg", cats: ["grades"], title: "TMRF Céilí Teacher Exam Syllabus", type: "Qualification", audience: "Future céilí teachers", version: "V1", effective: "February 2026", status: "current", access: "public", priority: "Medium",
      url: C + "2026/01/TMRF_Syllabus_V1_Feb26.pdf", src: "https://www.clrg.ie/tmrf-tcrg-exams/",
      summary: "The exam to teach céilí dancing with CLRG. Open from age 20.",
      points: ["Three parts: a written céilí test, a practical céilí teaching test and oral Irish (optional outside Ireland)."] },
    { id: "clrg-pastpapers", org: "clrg", cats: ["grades"], title: "Past Exam Papers", type: "Study material", audience: "Exam candidates", version: "January 2025", effective: "January 2025", status: "current", access: "public", priority: "Low",
      url: C + "2025/03/CLRGExams_PastExamPapers_Jan25_V1.pdf", src: "https://www.clrg.ie/tmrf-tcrg-exams/",
      summary: "Earlier written papers for the teacher and adjudicator exams, for practice." },
    { id: "clrg-fees", org: "clrg", cats: ["grades"], title: "Exam Fees", type: "Fees", audience: "Exam candidates", version: "August 2025", effective: "August 2025", status: "current", access: "public", priority: "Low",
      url: C + "2025/08/ExamFees_Aug2025.pdf", src: "https://www.clrg.ie/adcrg-bg-exams/",
      summary: "What each CLRG teacher, adjudicator and examiner exam costs." },
    { id: "clrg-adcrg", org: "clrg", cats: ["judging"], title: "ADCRG Adjudicator Exam Syllabus", type: "Qualification", audience: "Teachers becoming judges", version: "V1", effective: "February 2026", status: "current", access: "public", priority: "High",
      url: C + "2026/01/ADCRG_Syllabus_V1_Feb26.pdf", src: "https://www.clrg.ie/adcrg-bg-exams/",
      summary: "How a CLRG teacher qualifies to judge feiseanna. It shows what judges are trained to look for.",
      points: ["Open from age 30, to TCRGs who have taught actively with CLRG for 5 years.", "Six sections, including written céilí and music tests, a practical test judging step and céilí dancing, and a written test on adding up marks and working out placings."] },
    { id: "clrg-bg", org: "clrg", cats: ["judging", "grades"], title: "BG Grade Examiner Syllabus", type: "Qualification", audience: "Grade examiners", version: "V1", effective: "August 2025", status: "current", access: "public", priority: "Low",
      url: C + "2025/08/BG_Syllabus_V1_Aug25.pdf", src: "https://www.clrg.ie/adcrg-bg-exams/",
      summary: "The qualification for examiners who run Grades 1 to 10. (SDCRG examiners cover Grades 11 and 12.)" },
    { id: "clrg-worlds", org: "clrg", cats: ["champs", "scoring", "music"], title: "World Championships Syllabus (Oireachtas Rince na Cruinne 2026)", type: "Championship syllabus", audience: "Dancers, parents and teachers", version: "2026", effective: "2026", status: "past", access: "public", priority: "High",
      url: "https://files.clrgoireachtas.com/2026_ornc_syllabus.pdf", src: "https://www.clrgoireachtas.com/",
      summary: "The rules for the 2026 Worlds. The 2027 syllabus is not published yet, so this is the latest one to read.",
      points: ["Who is eligible and how dancers qualify.", "Entries, scoring, mishaps and re-dances, recalls and awards.", "Music speeds and the official set dance list.", "Team events: four hands, céilí, figures and dance drama."] },
    { id: "clrg-allireland", org: "clrg", cats: ["champs", "scoring"], title: "All-Ireland Championships Syllabus (Oireachtas Rince na hÉireann 2027)", type: "Championship syllabus", audience: "Dancers, parents and teachers", version: "Updated 5 November 2026", effective: "2027", status: "current", access: "public", priority: "High",
      url: "https://files.clrgoireachtas.com/2027_ornh_syllabus.pdf", src: "https://www.clrgoireachtas.com/",
      summary: "The rules for the 2027 All-Irelands, including which places qualify for the 2027 Worlds.",
      points: ["Eligibility, entries and fees.", "Scoring, mishaps and re-dances, recalls and awards.", "Music speeds, the official set dance list and team events.", "2027 World qualifying status."] },
    { id: "clrg-ceili", org: "clrg", cats: ["music"], title: "Ár Rincí Céilí", type: "Technical reference book", audience: "Teachers and céilí dancers", version: "2015 edition", effective: "1 September 2015", status: "current", access: "paid", priority: "High",
      url: "https://www.clrg.ie/music-and-dance-committee/", src: "https://www.clrg.ie/music-and-dance-committee/",
      summary: "CLRG's official céilí dance handbook, with a DVD of the thirty dances. It replaced the older Ár Rince Foirne on 1 September 2015. Sold through CLRG.",
      points: ["CLRG also has official traditional set dance videos, free on its YouTube channel."] },
    { id: "clrg-cp", org: "clrg", cats: ["ethics"], title: "Child Protection Policy", type: "Policy", audience: "Everyone", version: "V1", effective: "March 2025", status: "current", access: "public", priority: "High",
      url: C + "2025/06/CLRG_CPPolicy_V1_Mar25.pdf", src: "https://www.clrg.ie/child-protection/",
      summary: "How CLRG keeps children safe, and who to contact with a concern. CLRG has zero tolerance for abuse, bullying, racism and sexist behaviour towards young people." },
    { id: "clrg-vetting", org: "clrg", cats: ["ethics"], title: "Vetting Policy", type: "Policy", audience: "Teachers and adjudicators", version: "July 2025", effective: "July 2025", status: "current", access: "public", priority: "Medium",
      url: C + "2026/04/CLRG_VettingPolicy_July2025.pdf", src: "https://www.clrg.ie/vetting/",
      summary: "Every registered teacher and adjudicator must keep a current background check and confirm it each year when they register." },
    { id: "clrg-conduct", org: "clrg", cats: ["ethics"], title: "Code of Conduct", type: "Policy", audience: "Teachers and adjudicators", version: "V1", effective: "December 2016", status: "current", access: "public", priority: "High",
      url: C + "2025/03/CLRG_CodeofConduct_Dec16_V1.pdf", src: "https://www.clrg.ie/ethics-committee/",
      summary: "The professional behaviour CLRG expects from its members. Complaints are investigated by the Ethics Committee under this code." },
    { id: "clrg-discipline", org: "clrg", cats: ["ethics"], title: "Complaints and Disciplinary Policy", type: "Policy", audience: "Everyone", version: "November 2025", effective: "November 2025", status: "current", access: "public", priority: "High",
      url: C + "2025/11/19656-CLRG-COMPLAINTS-DISCIPLINARY-POLICY-PROCEDURES_Nov25.pdf", src: "https://www.clrg.ie/ethics-committee/",
      summary: "How a complaint is made, investigated and decided. The Ethics Committee investigates in confidence and passes its findings on for a final decision." },
    { id: "clrg-tcrg-change", org: "clrg", cats: ["updates", "grades"], title: "Change: TCRG applicants need Grades 1 to 10", type: "Rule change", audience: "Future teachers", version: "Notice", effective: "1 January 2027", status: "upcoming", access: "public", priority: "High",
      url: "https://www.clrg.ie/grade-exams/", src: "https://www.clrg.ie/grade-exams/",
      summary: "From 1 January 2027, everyone applying for the TCRG teacher exam must have passed Grades 1 to 10 and send proof with the application.",
      points: ["Heads up: CLRG's TCRG exam page still says Grades 1 to 12 have been needed since 2018. The new syllabus and the Grade Exams page both say 1 to 10."] },

    // ---------- An Chomhdháil ----------
    { id: "ac-rulebook", org: "comhdhail", cats: ["rules", "costume", "champs"], title: "An Chomhdháil Rulebook", type: "Rulebook", audience: "Teachers, dancers and parents", version: "Online edition", effective: "Current", status: "current", access: "public", priority: "High",
      url: AC + "policies/rulebook", src: AC + "policies/rulebook",
      summary: "One page with all the competition rules: class rules, costume and restyling, general and solo competitions, teams, provincial championships and qualifiers, World Championships and penalties.",
      points: ["Beginners A, B and C may not wear solo costumes.", "Class figure costume only, up to and including under 9.", "A championship win under 3 adjudicators makes a dancer open for life in those dances."],
      ref: "Sections 2 (costume) and 5 (solo)" },
    { id: "ac-dancers", org: "comhdhail", cats: ["ethics"], title: "Code of Conduct: Dancers", type: "Policy", audience: "Dancers", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: AC + "policies/codes-of-conduct", src: AC + "policies/codes-of-conduct",
      summary: "What An Chomhdháil expects from dancers in class and at feiseanna, such as arriving on time and wearing suitable clothes." },
    { id: "ac-parents", org: "comhdhail", cats: ["ethics"], title: "Code of Conduct: Parents and Guardians", type: "Policy", audience: "Parents", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: AC + "policies/codes-of-conduct", src: AC + "policies/codes-of-conduct",
      summary: "What is expected of parents, guardians and carers, in class and at events. Very useful for families, because it covers life outside the competition itself." },
    { id: "ac-cp", org: "comhdhail", cats: ["ethics"], title: "Child Protection Policy", type: "Policy", audience: "Everyone", version: "28 February 2023", effective: "28 February 2023", status: "current", access: "public", priority: "High",
      url: "https://web.irishdancingorg.com/pdfdownload.php?f=CPP28022023.pdf", src: AC + "policies/child-welfare-protection",
      summary: "The full child protection policy, plus a quick step-by-step guide to reporting a concern and the contact list of child protection officers for each branch." },
    { id: "ac-coi", org: "comhdhail", cats: ["ethics"], title: "Conflict of Interest Policy", type: "Policy", audience: "Members", version: "", effective: "", status: "unpublished", access: "notonline", priority: "High",
      url: AC + "policies/codes-of-conduct", src: AC + "policies/codes-of-conduct",
      summary: "The codes of conduct say this policy exists, but it is not posted on An Chomhdháil's website. Ask An Chomhdháil for a copy." },
    { id: "ac-vetting", org: "comhdhail", cats: ["ethics"], title: "Garda/Police Vetting", type: "Policy", audience: "Members", version: "Online", effective: "Current", status: "current", access: "public", priority: "Medium",
      url: AC + "policies/garda-vetting", src: AC + "policies/garda-vetting",
      summary: "All members and associates who work with children must be vetted." },
    { id: "ac-bullying", org: "comhdhail", cats: ["ethics"], title: "Anti-Bullying Policy", type: "Policy", audience: "Everyone", version: "", effective: "", status: "unpublished", access: "notonline", priority: "Medium",
      url: AC + "policies/anti-bullying", src: AC + "policies/anti-bullying",
      summary: "An Chomhdháil says this policy is being finished and will be posted soon." },
    { id: "ac-gdpr", org: "comhdhail", cats: ["ethics"], title: "GDPR and Privacy Statement", type: "Policy", audience: "Members", version: "Online", effective: "Current", status: "current", access: "public", priority: "Low",
      url: AC + "policies/gdpr", src: AC + "policies/gdpr",
      summary: "How An Chomhdháil and its members must handle personal information." },
    { id: "ac-worlds", org: "comhdhail", cats: ["champs"], title: "World, All Ireland and GB Championships", type: "Championship information", audience: "Dancers and parents", version: "2027", effective: "2027", status: "current", access: "public", priority: "High",
      url: AC + "world-championships", src: AC + "world-championships",
      summary: "Dates, venues and past results for An Chomhdháil's major championships. The championship rules themselves are in the rulebook; a separate syllabus is not posted online.",
      points: ["World Championships 2027: 20 to 27 March, INEC Killarney.", "Great Britain Championships 2027: 25 to 27 June, East Kilbride, Scotland.", "Public results for past Worlds, GB and All Ireland championships."] },
    { id: "ac-ceili", org: "comhdhail", cats: ["music"], title: "Leabhar Rince Céilí", type: "Technical reference book", audience: "Teachers and céilí dancers", version: "", effective: "", status: "current", access: "notonline", priority: "Medium",
      url: "https://web.irishdancingorg.com/", src: "https://web.irishdancingorg.com/",
      summary: "An Chomhdháil's céilí dance book. It is not sold or posted on the website, so we could not check its edition. Ask your teacher." },
    { id: "ac-exams", org: "comhdhail", cats: ["grades", "judging"], title: "TCRG and MRG Exam Information", type: "Qualification", audience: "Future teachers", version: "", effective: "", status: "current", access: "members", priority: "Medium",
      url: AC + "about-us/joining-an-chomhdhail", src: AC + "about-us/joining-an-chomhdhail",
      summary: "Exam details are not posted. Anyone interested in the teacher exams contacts the Secretary of An Chomhdháil." },

    // ---------- WIDA ----------
    { id: "wida-rules", org: "wida", cats: ["rules", "costume", "music"], title: "WIDA Competition Rules", type: "Rulebook", audience: "Dancers, parents and teachers", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: W + "competition-rules", src: W + "competition-rules",
      summary: "All of WIDA's feis rules on one page: conduct, the pick-up system, moving up grades, céilí and figure dances, premierships and championships, Oireachtasaí, Worlds, steps, speeds, costume and transfers.",
      points: ["WIDA feiseanna are open to dancers from every organization, and to independent dancers.", "A dancer who has stopped competing for ten years or more may start again at beginner.", "Céilí dances must be danced as described in the WIDA Céilí Book."],
      ref: "Sections 1, 5.8 and 6" },
    { id: "wida-grades", org: "wida", cats: ["grades", "scoring"], title: "Grade Examinations Syllabus", type: "Examination", audience: "Dancers and teachers", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: W + "grade-examinations", src: W + "grade-examinations",
      summary: "Every WIDA grade from 1 to 11, with the dances, céilí dances and general knowledge for each, and how the marks are split.",
      points: ["Grade 1 starts at age 7: 70 marks for dancing (beginner reel and light jig, plus the Walls of Limerick) and 30 for general knowledge.", "Grade 1 is pass or fail.", "Finishing Grade 10 gives the TMRF and Grade 11 the TCRG teacher qualification (age 18 for both)."] },
    { id: "wida-tcrg", org: "wida", cats: ["grades"], title: "TCRG Examinations", type: "Qualification", audience: "Future teachers", version: "Online", effective: "Current", status: "current", access: "public", priority: "Medium",
      url: W + "tcrg-examinations", src: W + "tcrg-examinations",
      summary: "The step dance teacher exam, taken in four parts. Candidates must be WIDA affiliates.",
      points: ["Part 1 from age 16, Part 4 from age 18.", "Outside Western Europe, 2027 exams are held digitally."] },
    { id: "wida-tmrf", org: "wida", cats: ["grades"], title: "TMRF Examinations", type: "Qualification", audience: "Future céilí teachers", version: "Online", effective: "Current", status: "current", access: "public", priority: "Medium",
      url: W + "tmrf-examinations", src: W + "tmrf-examinations",
      summary: "The céilí teacher exam, in four parts. Candidates teach céilí dances from the WIDA Céilí Book, chosen by the examiners." },
    { id: "wida-guide", org: "wida", cats: ["grades"], title: "Guidelines for TCRG and TMRF Candidates", type: "Guidance", audience: "Exam candidates", version: "PDF", effective: "Current", status: "current", access: "public", priority: "Medium",
      url: W + "s/Guidelines-for-TCRGTMRF-candidates.pdf", src: W + "tcrg-examinations",
      summary: "WIDA's practical advice for getting ready for the teacher exams." },
    { id: "wida-faq", org: "wida", cats: ["grades"], title: "Qualifications FAQs", type: "Guidance", audience: "Exam candidates", version: "Online", effective: "Current", status: "current", access: "public", priority: "Medium",
      url: W + "qualifications-faqs", src: W + "qualifications-faqs",
      summary: "Plain answers about WIDA's two routes to teaching: the TCRG and TMRF exams, or working through Grades 1 to 11. Includes a link to study materials." },
    { id: "wida-adcrg", org: "wida", cats: ["judging"], title: "ADCRG Training", type: "Qualification", audience: "Teachers becoming judges", version: "Online", effective: "Current", status: "current", access: "public", priority: "Medium",
      url: W + "adcrg-training", src: W + "adcrg-training",
      summary: "How a WIDA teacher trains to become an adjudicator.",
      points: ["Must be a paid-up WIDA affiliate, a fully qualified teacher, and at least 23."] },
    { id: "wida-sgd", org: "wida", cats: ["judging"], title: "SGD Training", type: "Qualification", audience: "Adjudicators", version: "Online", effective: "Current", status: "current", access: "public", priority: "Low",
      url: W + "sgd-training", src: W + "sgd-training",
      summary: "Adjudicators can train as grade examiners (SGD) after 5 years as a fully qualified WIDA ADCRG." },
    { id: "wida-ceili", org: "wida", cats: ["music"], title: "WIDA Céilí Book", type: "Technical reference book", audience: "Teachers and céilí dancers", version: "", effective: "", status: "current", access: "paid", priority: "High",
      url: "https://wida.gofeis.net/product", src: W + "competition-rules",
      summary: "WIDA's own book of céilí dances. It is the official version for WIDA céilí competitions and for the grade and teacher exams. Sold through WIDA's online shop." },
    { id: "wida-trad", org: "wida", cats: ["music"], title: "Traditional Set Dances", type: "Technical reference", audience: "Teachers and dancers", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: W + "traditional-sets", src: W + "traditional-sets",
      summary: "WIDA's standard versions of the traditional sets, front and back: St. Patrick's Day, Jockey to the Fair, the Blackbird, Garden of Daisies, Job of Journeywork, King of the Fairies, the Hunt, Three Sea Captains and White Blanket." },
    { id: "wida-syllabi", org: "wida", cats: ["champs", "music"], title: "Feis and Championship Syllabi", type: "Championship syllabus", audience: "Dancers and parents", version: "2027 season", effective: "2027", status: "current", access: "public", priority: "High",
      url: W + "syllabi", src: W + "syllabi",
      summary: "What is danced at each level of a local feis, plus the syllabi for the World, International and European Championships, the National Oireachtasaí and the modern set tunes.",
      points: ["Worlds: dancers dance at least two solos and a premiership or championship at a qualifying event.", "The European Championships 2027 have no qualifying rules."] },
    { id: "wida-worlds", org: "wida", cats: ["champs"], title: "World Championships 2027", type: "Championship information", audience: "Dancers and parents", version: "2027", effective: "31 March 2027", status: "current", access: "public", priority: "High",
      url: W + "widaworlds", src: W + "widaworlds",
      summary: "The 2027 WIDA Worlds are at ICC Birmingham, UK, from 31 March to 3 April 2027. Open championship dancers must first dance at a qualifying event." },
    { id: "wida-oireachtas", org: "wida", cats: ["champs"], title: "Oireachtas Information", type: "Championship information", audience: "Dancers and parents", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: W + "oireachtas", src: W + "oireachtas",
      summary: "The Intercontinental Digital Oireachtas is the qualifier for dancers in Asia, Australasia and North America. Dancers must also meet the local feis rule." },
    { id: "wida-cp", org: "wida", cats: ["ethics"], title: "Child Protection Policy", type: "Policy", audience: "Everyone", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: W + "child-protection-policy", src: W + "about",
      summary: "WIDA's commitments for keeping young dancers safe." },
    { id: "wida-conduct", org: "wida", cats: ["ethics"], title: "Code of Conduct", type: "Policy", audience: "Teachers and affiliates", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: W + "code-of-conduct", src: W + "about",
      summary: "How WIDA teachers are expected to behave: with integrity, courtesy and respect to everyone, working well with other dance professionals and organizations." },
    { id: "wida-constitution", org: "wida", cats: ["rules"], title: "Constitution", type: "Governance", audience: "Affiliates", version: "Online", effective: "Current", status: "current", access: "public", priority: "Low",
      url: W + "constitution", src: W + "about",
      summary: "WIDA's aims and how the organization is run." },

    // ---------- CRN ----------
    { id: "crn-rules", org: "crn", cats: ["rules"], title: "CRN Competition Rules", type: "Rulebook", audience: "Teachers", version: "", effective: "", status: "current", access: "members", priority: "High",
      url: "https://www.crn.ie/contact-us/", src: "https://www.crn.ie/",
      summary: "CRN does not post its competition rules or grade levels online. Ask your CRN teacher, or contact CRN." },
    { id: "crn-prospectus", org: "crn", cats: ["grades", "judging"], title: "Full Exam Prospectus", type: "Qualification", audience: "Future teachers and adjudicators", version: "Word document", effective: "Current", status: "current", access: "public", priority: "High",
      url: "https://www.crn.ie/download/media/126/", src: "https://www.crn.ie/about-us/teacher-training/",
      summary: "The full prospectus for CRN's teacher (Oide Damhsa) and adjudicator (Árd Diploma) exams. Teacher exams run twice a year, the adjudicator exam once a year." },
    { id: "crn-teacher", org: "crn", cats: ["grades"], title: "Oide Damhsa Teacher Exam (TMCRN and ODCRN)", type: "Qualification", audience: "Future teachers", version: "Online", effective: "Current", status: "current", access: "public", priority: "Medium",
      url: "https://www.crn.ie/training/exams/", src: "https://www.crn.ie/training/",
      summary: "CRN's teacher exam is called Oide Damhsa. Part 1 (TMCRN) is open from 18 and Part 2 (ODCRN) from 21. Candidates can send videos of dancing and teaching.",
      points: ["Part 1 covers Bun Grád, Ullmhúchán and Meán Grád solos, six traditional sets, céilí teaching and a written exam.", "Part 2 covers Árd Grád solos for each age group and 12 contemporary set dances.", "Note: Oide Damhsa is CRN's exam name, not a céilí book."] },
    { id: "crn-adcrn", org: "crn", cats: ["judging"], title: "ADCRN Adjudicator Exam (Árd Diploma)", type: "Qualification", audience: "Teachers becoming judges", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: "https://www.crn.ie/training/adcrn/", src: "https://www.crn.ie/training/",
      summary: "How a CRN teacher qualifies to judge. Held once a year, open from age 30, and candidates need the examining panel's approval before training starts." },
    { id: "crn-champs", org: "crn", cats: ["champs"], title: "National and World Championship Syllabi", type: "Championship syllabus", audience: "Dancers and parents", version: "", effective: "", status: "unpublished", access: "notonline", priority: "High",
      url: "https://crn.feishost.com/home", src: "https://www.crn.ie/",
      summary: "CRN does not post its championship syllabi on its website. Events and entries are on CRN's FeisHost page." },

    // ---------- CRDM ----------
    { id: "crdm-019", org: "crdm", cats: ["champs", "rules"], title: "CRDM019 Awards and Championships", type: "Competition rule", audience: "Dancers, parents and teachers", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "High",
      url: CR + "CRDM019-Awards-Championships.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "Who can enter each award and championship.",
      points: ["A dancer's age group is their age on the day of the feis.", "At most 3 awards; boys and men may enter 1 championship.", "The A Award is for dancers with 3 or more solo dances in A grades; the B Award for 2 or more in B grades.", "A 1-adjudicator championship needs at least 2 solos first.", "Modern set dances from age 9 (since September 2014)."] },
    { id: "crdm-020", org: "crdm", cats: ["rules", "ethics"], title: "CRDM020 Core Feis Rules", type: "Competition rule", audience: "Parents and teachers", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "High",
      url: CR + "CRDM020-Core-Rules.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "The basic rules at every CRDM feis.",
      points: ["Entries come only from CRDM teachers (or approved visitors), never from parents.", "No photos or video, including phones, except during presentations.", "No smoking, vaping or alcohol.", "Parents are responsible for their children's behaviour."] },
    { id: "crdm-023", org: "crdm", cats: ["champs"], title: "CRDM023 Qualification Criteria", type: "Competition rule", audience: "Dancers and parents", version: "Revision 01", effective: "1 July 2019", status: "current", access: "public", priority: "High",
      url: CR + "CRDM023-Qualification-Criteria.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "What a dancer needs to enter each award and championship, and to qualify for the All Irelands.",
      points: ["Prelim: must not have won an open championship with a modern set under 3 or 5 adjudicators.", "Premiership: age 9 and up, never having won that kind of open championship.", "All Irelands: dancers living in Ireland must dance at 4 feiseanna or more, including a reel competition."] },
    { id: "crdm-024", org: "crdm", cats: ["music", "rules"], title: "CRDM024 Céilí Rules", type: "Competition rule", audience: "Teachers and team dancers", version: "Revision 01", effective: "1 July 2019", status: "current", access: "public", priority: "Medium",
      url: CR + "CRDM024-C%C3%A9il%C3%AD-Rules.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "How céilí, figure and show dance competitions run.",
      points: ["Open team competitions have at least 3 adjudicators.", "Céilí dances come from Ár Rincí Céilí; wrong movements lose marks.", "Sets out how far each céilí dance is danced, and where the top couple stands."] },
    { id: "crdm-025", org: "crdm", cats: ["music"], title: "CRDM025 Music Tempos", type: "Competition rule", audience: "Dancers, parents and teachers", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "High",
      url: CR + "CRDM025-Music-Tempos.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "The music speed for every solo dance at each level, and for each traditional set.",
      points: ["Reel: 121 to 123 at Beginner A, 116 at Beginner B, 113 at Intermediate and Open.", "Treble jig: 88, 76, 73, 73. Hornpipe: 138, 130, 113, 113.", "Light jig: 116 at every level."] },
    { id: "crdm-026", org: "crdm", cats: ["music"], title: "CRDM026 Music Bars", type: "Competition rule", audience: "Dancers and teachers", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "Medium",
      url: CR + "CRDM026-Music-Bars.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "How many bars of music are danced in each competition.",
      points: ["Most solo dances are 32 bars; the Beginner A slip jig is 24.", "Rally reel: 16 bars.", "Set dances: lead on the right and left foot, set on the right."] },
    { id: "crdm-027", org: "crdm", cats: ["scoring"], title: "CRDM027 Championship Points", type: "Competition rule", audience: "Dancers, parents and teachers", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "High",
      url: CR + "CRDM027-Championship-Points.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "The points each placing earns from each adjudicator in a championship, from 1st to 50th.",
      points: ["1st 100, 2nd 75, 3rd 65, 4th 60, 5th 56, 6th 53, 7th 50, 8th 47, 9th 45, 10th 43.", "Then down by one or two points a place, to 1 point for 50th."] },
    { id: "crdm-028", org: "crdm", cats: ["music"], title: "CRDM028 Traditional Set Dances", type: "Competition rule", audience: "Dancers and teachers", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "High",
      url: CR + "CRDM028-Set-Dance-List-Traditional.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "The nine traditional sets CRDM accepts, with each one's time signature and bars. The traditional version must be danced.",
      points: ["St. Patrick's Day, Blackbird, Job of Journeywork, Garden of Daisies, Three Sea Captains, Jockey to the Fair, King of the Fairies, White Blanket and The Hunt."] },
    { id: "crdm-029", org: "crdm", cats: ["music"], title: "CRDM029 Modern Jig Set Dances", type: "Competition rule", audience: "Dancers and teachers", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "Medium",
      url: CR + "CRDM029-Modern-Jig-Set-Dance.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "The jig set dances allowed, with time signatures and bars for each, from the Sprig of Shillelagh to the Charlady." },
    { id: "crdm-031", org: "crdm", cats: ["champs"], title: "CRDM031 Awards and Championships", type: "Competition rule", audience: "Dancers, parents and teachers", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "Low",
      url: CR + "CRDM031-Awards-Championships.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "This file has the same text as CRDM019 (inside, it is labelled CRDM090). Read CRDM019." },
    { id: "crdm-032", org: "crdm", cats: ["costume"], title: "CRDM032 Footwear Rules", type: "Competition rule", audience: "Dancers and parents", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "High",
      url: CR + "CRDM032-Footwear-Rules.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "Which shoes are allowed.",
      points: ["Black leather or patent soft shoes, and black hard shoes.", "No coloured or diamanté shoes, even for presentations.", "No buckles or elastic on soft shoes; hard shoe buckles at most 2 inches by 1 inch."] },
    { id: "crdm-033", org: "crdm", cats: ["costume"], title: "CRDM033 Costume Rules", type: "Competition rule", audience: "Dancers and parents", version: "Revision 01", effective: "1 August 2018", status: "current", access: "public", priority: "High",
      url: CR + "CRDM033-Costume.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "What dancers may wear.",
      points: ["Beginner A and B dancers wear a class costume or skirt or trousers and a top, never a solo costume.", "Shoulders covered; no feathers.", "Skirts no shorter than mid-thigh at the back.", "White bubble socks, or black tights of at least 70 denier."] },
    { id: "crdm-094", org: "crdm", cats: ["rules"], title: "CRDM094 Parent Feis Rules", type: "Competition rule", audience: "Parents", version: "Revision 01", effective: "1 February 2019", status: "current", access: "public", priority: "High",
      url: CR + "CRDM094-Parent-Feis-Rule.pdf", src: "https://www.crdm.ie/competition-rules/",
      summary: "The feis rules written for parents: entries, fees, refunds and what happens if a feis changes.",
      points: ["All entries are paid in advance through the teacher; no paying on the day.", "If a feis is cancelled and moved to a date that doesn't suit, families get a full refund.", "Competitions with too few dancers may be merged or cancelled on the day."] },
    { id: "crdm-adcrg", org: "crdm", cats: ["judging"], title: "ADCRG Adjudicator Exam Syllabus", type: "Qualification", audience: "Teachers becoming judges", version: "Online", effective: "1 September 2024", status: "current", access: "public", priority: "Medium",
      url: "https://www.crdm.ie/adjudicators-examination-a-d-c-r-g", src: "https://www.crdm.ie/exams/",
      summary: "CRDM's adjudicator exam. Open from age 30 to candidates CRDM accepts as suitable." },
    { id: "crdm-tcrg", org: "crdm", cats: ["grades"], title: "TCRG Teacher Exam Syllabus", type: "Qualification", audience: "Future teachers", version: "Online", effective: "1 January 2017", status: "current", access: "public", priority: "Medium",
      url: "https://www.crdm.ie/tcrg-syllabus-of-examination/", src: "https://www.crdm.ie/exams/",
      summary: "CRDM's teacher exam. Open from 21, with a recommendation from a CRDM teacher or adjudicator. All grade exams must be passed first." },
    { id: "crdm-tmrf", org: "crdm", cats: ["grades"], title: "TMRF Céilí Teacher Exam Syllabus", type: "Qualification", audience: "Future céilí teachers", version: "Online", effective: "1 January 2017", status: "current", access: "public", priority: "Low",
      url: "https://www.crdm.ie/tmrf-syllabus-of-examination/", src: "https://www.crdm.ie/exams/",
      summary: "CRDM's céilí teacher exam. Open from 21." },
    { id: "crdm-grades", org: "crdm", cats: ["grades"], title: "Grade Examinations", type: "Examination", audience: "Dancers", version: "", effective: "", status: "current", access: "members", priority: "Medium",
      url: "https://www.crdm.ie/grade-examination-information/", src: "https://www.crdm.ie/exams/",
      summary: "CRDM does not post a grade syllabus. Teachers arrange grade exams with their region's grade exam officer." },
    { id: "crdm-cs", org: "crdm", cats: ["ethics"], title: "Child Safeguarding Statement", type: "Policy", audience: "Everyone", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: "https://www.crdm.ie/child-safeguarding-statement/", src: "https://www.crdm.ie/child-safeguarding-statement/",
      summary: "CRDM's commitment to keeping children safe, backed by a written risk assessment covering classes, competitions and events." },

    // ---------- Added Dec 3 2026 (second pass, approved by Shannon) ----------
    // CLRG
    { id: "clrg-costume", org: "clrg", cats: ["costume", "rules"], title: "Costume Rules", type: "Rule extract", audience: "Dancers and parents", version: "V2", effective: "June 2025", status: "current", access: "public", priority: "High",
      url: C + "2025/07/CostumeRules_June25_V2.pdf", src: "https://www.clrg.ie/rules-committee/",
      summary: "CLRG's own handout of the costume, make-up and shoe rules, taken from Section 5 of the rulebook. The rulebook has been updated since, so check the current rulebook too.",
      points: ["Championship solo costumes (prelim and open, 3+ judges) may not show names, initials or award symbols like globes. A dancer who can't fix it may dance but won't be scored (from 1 September 2025).", "Necklines at the collarbone or higher; full front, side and back with sleeves; no feathers; no cartoon characters.", "Bun Grád and Tús Grád dancers, up to and including Under 12, wear a class costume or a plain top with a skirt or trousers.", "No make-up (including false eyelashes and tan on the face) up to and including Under 10, or in the first two grades up to Under 12. This goes by the competition's age group, not the dancer's age.", "Hard shoe heels: no metal parts and at most 1.5 inches high."],
      ref: "Rulebook Section 5" },
    { id: "clrg-rulehistory", org: "clrg", cats: ["updates", "rules"], title: "Rulebook versions in 2026", type: "Rule change history", audience: "Teachers and parents", version: "V1 to V6", effective: "January to September 2026", status: "current", access: "public", priority: "High",
      url: C + "2026/09/CLRG_Rules_V6_Sept26.pdf", src: "https://www.clrg.ie/rules-committee/",
      summary: "CLRG updated its rulebook six times in 2026. Only the newest version (V6, September 2026) counts, so older copies saved on phones or shared in groups may be out of date.",
      points: ["V1 January, V2 and V2.1 February, V3 March, V4 April, V5 May and July, V6 September 2026.", "If a rule you were told about doesn't match, check the version number on the cover."] },
    { id: "clrg-appguide", org: "clrg", cats: ["grades"], title: "Exam Application Reference Guide", type: "Guidance", audience: "Exam candidates", version: "V3.1", effective: "October 2026", status: "current", access: "public", priority: "Low",
      url: C + "2026/10/CLRG_Exams_AppReferenceGuide_V.3.1_Oct26.pdf", src: "https://www.clrg.ie/tmrf-tcrg-exams/",
      summary: "A checklist of the documents and details needed to apply online for the TMRF, TCRG, ADCRG and BG exams, such as a passport photo, ID, references and the approval form. A place is only confirmed once the receipt arrives." },
    { id: "clrg-maths", org: "clrg", cats: ["grades", "scoring"], title: "Past Maths Papers", type: "Study material", audience: "Exam candidates", version: "January 2025", effective: "January 2025", status: "current", access: "public", priority: "Low",
      url: C + "2025/03/CLRGExams_PastMathPapers_Jan25_V1-1.pdf", src: "https://www.clrg.ie/adcrg-bg-exams/",
      summary: "Earlier exam papers on adding up marks and working out placings, for people preparing for the judging exams." },
    { id: "clrg-ddf", org: "clrg", cats: ["rules"], title: "Dance Development Fund", type: "Funding guidance", audience: "Groups and teachers", version: "2026", effective: "September 2026", status: "current", access: "public", priority: "Low",
      url: C + "2026/09/CLRG_DDF_SubmissionCriteria.pdf", src: "https://www.clrg.ie/",
      summary: "How to apply to CLRG for funding for non-profit Irish dance projects. Running a feis does not qualify, and CLRG must be credited on anything it funds." },
    { id: "clrg-privacy", org: "clrg", cats: ["ethics"], title: "Privacy Notice", type: "Policy", audience: "Everyone", version: "V1", effective: "December 2025", status: "current", access: "public", priority: "Low",
      url: C + "2025/12/CLRG_PrivacyNotice_V1_Dec25.pdf", src: "https://www.clrg.ie/",
      summary: "How CLRG collects and uses personal information." },
    { id: "clrg-britnats", org: "clrg", region: "Great Britain", cats: ["champs"], title: "British National Championships 2026 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2026", effective: "2026", status: "past", access: "public", priority: "High",
      url: C + "2026/07/36ed9cda-0c17-42e7-8b85-77fcb5e29990-e34fa007-8171-45b1-bdd1-0daaa9e6f8dd-2026-05-02T16-49_09-910Z.pdf", src: "https://www.clrg.ie/find-a-feis/",
      summary: "The competitions, rules and entry details for the 2026 British Nationals." },
    { id: "clrg-gbchamps", org: "clrg", region: "Great Britain", cats: ["champs"], title: "Great Britain Championships 2026 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2026", effective: "2026", status: "past", access: "public", priority: "High",
      url: C + "2026/07/45201_Great-Britain-Syllabus-2026.pdf", src: "https://www.clrg.ie/find-a-feis/",
      summary: "The competitions, rules and entry details for the 2026 Great Britain Championships, a World qualifier." },
    { id: "clrg-scotland", org: "clrg", region: "Scotland", cats: ["champs"], title: "All-Scotland Championships 2026 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2026", effective: "2026", status: "past", access: "public", priority: "Medium",
      url: C + "2026/04/All-Scotland-Syllabus-Final2026.pdf", src: "https://www.clrg.ie/find-a-feis/",
      summary: "The competitions and entry details for the 2026 All-Scotland Championships." },
    { id: "clrg-europe", org: "clrg", region: "Continental Europe", cats: ["champs"], title: "Continental European Championships 2026 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2026", effective: "2026", status: "past", access: "public", priority: "High",
      url: C + "2026/08/Continental-European-Irish-Dancing-Championships-World-Qualifiers-2026.pdf", src: "https://www.clrg.ie/find-a-feis/",
      summary: "The 2026 Continental European Championships, the World qualifier for CLRG dancers in mainland Europe." },
    { id: "clrg-neengland", org: "clrg", region: "England", cats: ["champs"], title: "NE England Championships 2026 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2026", effective: "2026", status: "past", access: "public", priority: "Low",
      url: C + "2026/04/NEOEC-2026-SYLLABUS.pdf", src: "https://www.clrg.ie/find-a-feis/",
      summary: "The adjudicators, competitions and entry details for the 2026 North East of England Championships." },
    { id: "clrg-australia", org: "clrg", region: "AIDA (Australia)", cats: ["champs"], title: "Australian Irish Dancing Championships 2025 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2025", effective: "2025", status: "past", access: "public", priority: "High",
      url: C + "2025/09/2025-Australian-Irish-Dancing-Championships-Syllabus.pdf", src: "https://www.clrg.ie/find-a-feis/",
      summary: "The national championships for CLRG dancers in Australia. This is the latest one posted; check for the 2026 version." },
    { id: "clrg-nz", org: "clrg", region: "TIDA (New Zealand)", cats: ["champs"], title: "TIDA of NZ Championships 2025 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2025", effective: "25 to 27 September 2025", status: "past", access: "public", priority: "Medium",
      url: C + "2025/06/2025-NATIONAL-CHAMPIONSHIPS-OFFICIAL-SYLLABUS-V2.pdf", src: "https://www.clrg.ie/find-a-feis/",
      summary: "New Zealand's 2025 national championships in Takapuna, with adjudicators from the USA and Ireland." },

    // CLRG regional bodies
    { id: "idtana-ethics", org: "clrg", region: "IDTANA (North America)", cats: ["ethics"], title: "IDTANA Code of Ethics", type: "Policy", audience: "Teachers", version: "2023", effective: "February 2023", status: "current", access: "public", priority: "High",
      url: "https://idtana.wpengine.com/wp-content/uploads/2023/02/CodeofEthicsIDTANAFinal.pdf", src: "https://idtana.org/ethics/",
      summary: "The ethics IDTANA expects from its member teachers in the United States, Canada and Mexico. IDTANA teachers are also vetted through CLRG and follow SafeSport (US) and Canadian child protection rules." },
    { id: "idtana-conduct", org: "clrg", region: "IDTANA (North America)", cats: ["ethics"], title: "IDTANA Code of Conduct and Disciplinary Procedure", type: "Policy", audience: "Teachers, parents and dancers", version: "2023", effective: "February 2023", status: "current", access: "public", priority: "High",
      url: "https://idtana.wpengine.com/wp-content/uploads/2023/02/Code-of-Conduct-and-Disciplinary-Procedure.pdf", src: "https://idtana.org/ethics/",
      summary: "How conduct complaints are handled in North America, and what happens when a member breaks the code." },
    { id: "idtana-naidc", org: "clrg", region: "IDTANA (North America)", cats: ["champs"], title: "North American Irish Dance Championships (NAIDC)", type: "Championship information", audience: "Dancers and parents", version: "2026", effective: "2 to 7 July 2026", status: "past", access: "public", priority: "High",
      url: "https://www.naidc26.com/", src: "https://idtana.org/naidc/",
      summary: "North American Nationals, a World qualifier. The 2026 event was in Orlando, Florida, and its official website has the full syllabus." },
    { id: "idtana-grades", org: "clrg", region: "IDTANA (North America)", cats: ["grades"], title: "Grade Exam Syllabus (IDTANA copy)", type: "Examination", audience: "Dancers and teachers", version: "May 2024", effective: "1 May 2024", status: "superseded", access: "public", priority: "Low",
      url: "https://idtana.org/wp-content/uploads/2024/08/2024_Syllabus_for_Grade_exams_from_1st_May-1.pdf", src: "https://idtana.org/exams/",
      summary: "IDTANA's Grade Exams page still links this 2024 syllabus. CLRG has replaced it with V2 (September 2026), so use CLRG's Grade Examination Syllabus instead." },
    { id: "idtana-south", org: "clrg", region: "Southern Region (US and Mexico)", cats: ["champs", "rules"], title: "Southern Region Oireachtas and regional rules", type: "Regional information", audience: "Dancers and parents", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: "https://www.idtana-southernregion.com/", src: "https://idtana.org/regions/",
      summary: "The Southern Region runs the Oireachtas (the Nationals and Worlds qualifier) for the southern US and Mexico, and sets local rules such as moving up." },
    { id: "idtana-west", org: "clrg", region: "Western US Region", cats: ["champs", "rules"], title: "Western US Region Oireachtas and regional rules", type: "Regional information", audience: "Dancers and parents", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: "https://www.westernusregion.com/", src: "https://idtana.org/regions/",
      summary: "The Western US Region's Oireachtas, teacher list and local rules." },
    { id: "idtana-ne", org: "clrg", region: "New England Region", cats: ["champs", "rules"], title: "New England Region Oireachtas and regional rules", type: "Regional information", audience: "Dancers and parents", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: "https://www.neidt.org/", src: "https://idtana.org/regions/",
      summary: "The New England Region's Oireachtas and local rules." },
    { id: "idtana-ecan", org: "clrg", region: "Eastern Canada Region", cats: ["champs", "rules"], title: "Eastern Canada Region Oireachtas and regional rules", type: "Regional information", audience: "Dancers and parents", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: "https://www.idtac-er.com/", src: "https://idtana.org/regions/",
      summary: "The Eastern Canadian Region's Oireachtas, school lists for Ontario and Quebec, and local rules." },
    { id: "aida-sa", org: "clrg", region: "AIDA (Australia)", cats: ["champs"], title: "AIDA SA, NT and TAS Regional Oireachtas 2026 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2026", effective: "2026", status: "current", access: "public", priority: "Medium",
      url: "https://comps-online.com.au/Documents/Organiser/OR000090/EV004164/Schedule/AIDA%20SA%20NT%20andTAS%20Regional%20Oireachtas%20Syllabus%202026.pdf", src: "https://comps-online.com.au/",
      summary: "The 2026 regional Oireachtas for South Australia, the Northern Territory and Tasmania.",
      points: ["All dancers must be registered with AIDA.", "Solo entries online; céilí entries through the teacher.", "No refunds on entries."] },
    { id: "tida-rules", org: "clrg", region: "TIDA (New Zealand)", cats: ["rules"], title: "TIDA of NZ Rules and Guidelines for Competing", type: "Regional rules", audience: "Dancers and parents", version: "Online", effective: "Current", status: "current", access: "public", priority: "High",
      url: "https://irishdance.co.nz/rules", src: "https://irishdance.co.nz/",
      summary: "New Zealand's own competition rules and guidelines, used alongside CLRG's rulebook. (This site blocks automated checks, so we could not re-check it.)" },
    { id: "tida-grading", org: "clrg", region: "TIDA (New Zealand)", cats: ["grades", "rules"], title: "TIDA of NZ Grading Syllabus", type: "Regional syllabus", audience: "Dancers and parents", version: "2025", effective: "2025", status: "current", access: "public", priority: "High",
      url: "https://irishdance.co.nz/uploads/2025-TIDANZ-Grading-Syllabus.pdf", src: "https://irishdance.co.nz/",
      summary: "What is danced at each grade in New Zealand. A 2026 version may be out; this site blocks automated checks." },
    { id: "tida-nats", org: "clrg", region: "TIDA (New Zealand)", cats: ["champs"], title: "TIDA of NZ National Championships 2026 Syllabus", type: "Championship syllabus", audience: "Dancers and parents", version: "2026", effective: "2026", status: "current", access: "public", priority: "Medium",
      url: "https://irishdance.co.nz/uploads/2026-National-Championships-Official-Syllabus.pdf", src: "https://irishdance.co.nz/",
      summary: "New Zealand's 2026 national championships. (This site blocks automated checks, so we could not re-check it.)" },

    // CRDM older files, still public
    { id: "crdm-gradessteps", org: "crdm", cats: ["rules", "grades"], title: "Grades and Steps", type: "Competition rule", audience: "Dancers and parents", version: "Code of Practice", effective: "January 2016", status: "current", access: "public", priority: "High",
      url: "https://www.crdm.ie/wp-content/uploads/2017/05/Grades-Steps.pdf", src: "https://www.crdm.ie/",
      summary: "How grades and age groups work at CRDM feiseanna. An older file that is still public but no longer linked from CRDM's pages.",
      points: ["Under 4 (Tiny Tots) competitions are not graded.", "One age group per dance in any grade.", "A win only moves a dancer up when there are at least six dancers in the competition."] },
    { id: "crdm-media", org: "crdm", cats: ["ethics"], title: "Media Policy", type: "Policy", audience: "Parents", version: "2017", effective: "2017", status: "current", access: "public", priority: "High",
      url: "https://www.crdm.ie/wp-content/uploads/2017/03/Media-Policy.pdf", src: "https://www.crdm.ie/",
      summary: "By attending a CRDM event, families agree that CRDM's official photographer or media partners may use their child's photo for promotion. Anyone else taking photos is not allowed." },
    { id: "crdm-hornpipe", org: "crdm", cats: ["music"], title: "Modern Hornpipe Set Dances", type: "Competition rule", audience: "Dancers and teachers", version: "List", effective: "", status: "current", access: "public", priority: "Medium",
      url: "https://www.crdm.ie/wp-content/uploads/2013/06/Modern-Hornpipe-Set-Dances.pdf", src: "https://www.crdm.ie/",
      summary: "The hornpipe-time set dances CRDM accepts, from the Ace and Deuce of Pipering to Rodney's Glory. The current list, CRDM029, only covers jig sets." },
    { id: "crdm-feisrules", org: "crdm", cats: ["rules"], title: "Feis Rules", type: "Competition rule", audience: "Parents and dancers", version: "2016", effective: "1 September 2016", status: "current", access: "public", priority: "Medium",
      url: "https://www.crdm.ie/wp-content/uploads/2017/05/Feis-Rules.pdf", src: "https://www.crdm.ie/",
      summary: "Everyday feis rules from 2016.",
      points: ["Dancers must be ready 30 minutes before their competition.", "Dancers enter the age group for their age on the day of the feis.", "CRDM is not liable for injuries; entering means accepting this."] },
    { id: "crdm-ethics", org: "crdm", cats: ["ethics"], title: "Code of Ethics for Teachers and Dancers", type: "Policy", audience: "Teachers and dancers", version: "2017", effective: "2017", status: "current", access: "public", priority: "Medium",
      url: "https://www.crdm.ie/wp-content/uploads/2017/03/Code-of-Ethics-for-Teachers-and-Dancers-of-CRDM.pdf", src: "https://www.crdm.ie/",
      summary: "The standards CRDM expects in class, including no alcohol, drugs, smoking or vaping, and honest, professional behaviour." },
    { id: "crdm-conduct", org: "crdm", cats: ["ethics"], title: "Code of Conduct", type: "Policy", audience: "Everyone at CRDM venues", version: "2017", effective: "2017", status: "current", access: "public", priority: "Medium",
      url: "https://www.crdm.ie/wp-content/uploads/2017/02/CRDM-Code-of-Conduct.pdf", src: "https://www.crdm.ie/",
      summary: "Behaviour that isn't accepted at CRDM venues, such as disruption, harassment, abusive or threatening language, and violence." },
    { id: "crdm-discrimination", org: "crdm", cats: ["ethics"], title: "Discrimination Policy", type: "Policy", audience: "Everyone", version: "2017", effective: "2017", status: "current", access: "public", priority: "Low",
      url: "https://www.crdm.ie/wp-content/uploads/2017/03/Discrimination-Policy.pdf", src: "https://www.crdm.ie/",
      summary: "What CRDM counts as discrimination and harassment, including on the basis of religion, sex, colour, orientation or disability." },
    { id: "crdm-social", org: "crdm", cats: ["ethics"], title: "Social Media Rules", type: "Policy", audience: "Teachers, dancers and parents", version: "2017", effective: "2017", status: "current", access: "public", priority: "Medium",
      url: "https://www.crdm.ie/wp-content/uploads/2017/04/Social-Media-Rules-of-CRDM.pdf", src: "https://www.crdm.ie/",
      summary: "Teachers, dancers, parents and families all represent CRDM online, and each person is responsible for what they post." },
    { id: "crdm-news", org: "crdm", cats: ["updates"], title: "CRDM Newsletters, Volumes 1 to 4", type: "Newsletter", audience: "Teachers and families", version: "2019", effective: "2019", status: "past", access: "public", priority: "Low",
      url: "https://www.crdm.ie/wp-content/uploads/2019/09/Vol-1.pdf", src: "https://www.crdm.ie/",
      summary: "CRDM's 2019 newsletters about how the organization works and what was changing. Volumes 2 to 4 are at the same address with Vol-2, Vol-3 and Vol-4." }
  ];

  const LOCK_KEY = "pid.library";
  // Unlocked by buying it in the iPhone app (pay.js); #/library/preview unlocks it on one phone for testing.
  function open() {
    if (window.PID_PAY && PID_PAY.owns("library")) return true;
    try { return localStorage.getItem(LOCK_KEY) === "preview"; } catch (e) { return false; }
  }

  const st = { org: null, cat: "", q: "" };

  window.PID_LIBRARY = function (A) {
    const e = A.esc;
    const orgName = (id) => (ORGS.find((o) => o.id === id) || {}).name || id;
    const orgLabel = (d) => orgName(d.org) + (d.region ? " · " + d.region : "");
    const catOf = (id) => CATS.find((c) => c.id === id);
    const fmt = (d) => { const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); };

    function matches(d, q) {
      if (!q) return true;
      const hay = [d.title, d.type, d.audience, d.summary, orgName(d.org), d.region || "", (d.points || []).join(" "), d.cats.map((c) => catOf(c).name).join(" ")].join(" ").toLowerCase();
      const words = hay.split(/[^a-z0-9áéíóú]+/);
      return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => words.some((x) => x.startsWith(w)));
    }
    const pool = () => DOCS.filter((d) => !st.org || d.org === st.org);

    function badges(d) {
      const acc = d.access === "public" ? "" : `<span class="lib-b ${d.access}">${e(ACCESS[d.access])}</span>`;
      const sts = d.status === "current" ? "" : `<span class="lib-b ${d.status}">${e(STATUS[d.status])}</span>`;
      return acc + sts;
    }
    const row = (d, grouped) => `<a class="lib-doc" href="#/library/doc/${d.id}">
      ${grouped ? (d.region ? `<span class="lib-org">${e(d.region)}</span>` : "") : `<span class="lib-org">${e(orgLabel(d))}</span>`}
      <strong>${e(d.title)}</strong>
      <span class="lib-meta">${e(d.type)}${d.effective && d.effective !== "Current" ? " · " + e(d.effective) : ""}</span>
      ${badges(d) ? `<span class="lib-badges">${badges(d)}</span>` : ""}
    </a>`;

    const orgChips = () => `<div class="lib-chips">${[{ id: "", name: "All" }].concat(ORGS).map((o) => `<button type="button" class="${(st.org || "") === o.id ? "on" : ""}" data-lib-org="${o.id}">${e(o.name)}</button>`).join("")}</div>`;
    const searchBox = () => `<label class="search lib-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" data-lib-q value="${e(st.q)}" placeholder="Search rules, dances, exams" aria-label="Search the library"></label>`;

    function home() {
      const list = pool();
      const results = st.q ? list.filter((d) => matches(d, st.q)) : null;
      return `<div class="lib-hero"><span aria-hidden="true">📚</span><h2>Library</h2></div>
        ${searchBox()}${orgChips()}
        ${results ? `<p class="small muted lib-count">${results.length} found</p>${results.map((d) => row(d)).join("") || `<div class="empty">Nothing found. Try another word.</div>`}`
        : `<div class="lib-cats">${CATS.map((c) => { const n = list.filter((d) => d.cats.includes(c.id)).length; return `<a class="lib-cat" href="#/library/cat/${c.id}"><span class="lib-ico" aria-hidden="true">${c.ico}</span><strong>${e(c.name)}</strong><span class="lib-n">${n}</span></a>`; }).join("")}</div>
          <p class="small muted lib-foot">${list.length} official documents. Our own summaries, with a link to the original.</p>`}`;
    }

    function category(id) {
      const c = catOf(id); if (!c) return home();
      const list = pool().filter((d) => d.cats.includes(id));
      const groups = st.org ? [st.org] : ORGS.map((o) => o.id);
      const body = groups.map((g) => { const ds = list.filter((d) => d.org === g); return ds.length ? (st.org ? "" : `<div class="az">${e(orgName(g).toUpperCase())}</div>`) + ds.map((d) => row(d, !st.org)).join("") : ""; }).join("");
      return `<div class="lib-hero"><span aria-hidden="true">${c.ico}</span><h2>${e(c.name)}</h2></div>
        <p class="muted lib-sub">${e(c.blurb)}</p>${orgChips()}
        ${st.org ? "" : `<p class="small muted lib-count">Side by side, for every organization.</p>`}
        ${body || `<div class="empty">Nothing here for ${e(orgName(st.org))} yet.</div>`}`;
    }

    function doc(id) {
      const d = DOCS.find((x) => x.id === id);
      if (!d) return home();
      const facts = [["Organization", orgName(d.org)], ["Regional authority", d.region], ["Type", d.type], ["For", d.audience], ["Version", d.version], ["In force", d.effective], ["Status", STATUS[d.status]], ["Access", ACCESS[d.access]], ["Rule reference", d.ref], ["Last checked", fmt(d.verified || V)]].filter((f) => f[1]);
      return `<span class="lib-org">${e(orgLabel(d))}</span>
        <h2 class="lib-title">${e(d.title)}</h2>
        <div class="lib-cattags">${d.cats.map((c) => `<a href="#/library/cat/${c}">${catOf(c).ico} ${e(catOf(c).name)}</a>`).join("")}</div>
        <div class="card lib-sum"><p>${e(d.summary)}</p>${d.points && d.points.length ? `<ul>${d.points.map((p) => `<li>${e(p)}</li>`).join("")}</ul>` : ""}</div>
        <a class="btn block" href="${e(d.url)}" target="_blank" rel="noopener">${d.access === "paid" ? "Where to get it ↗" : d.access === "notonline" || d.access === "members" ? "Official page ↗" : "Open the official document ↗"}</a>
        <dl class="lib-facts">${facts.map((f) => `<div><dt>${e(f[0])}</dt><dd>${e(f[1])}</dd></div>`).join("")}</dl>
        <p class="small muted">A summary in our own words, not the official text. Always check the original. ${d.src && d.src !== d.url ? `<a href="${e(d.src)}" target="_blank" rel="noopener">Where we found it ↗</a>` : ""}</p>`;
    }

    function locked() {
      return `<div class="lib-hero"><span aria-hidden="true">📚</span><h2>Library</h2></div>
        <div class="lib-cats lib-locked" aria-hidden="true">${CATS.map((c) => `<div class="lib-cat"><span class="lib-ico">${c.ico}</span><strong>${e(c.name)}</strong></div>`).join("")}</div>
        <div class="card lib-soon"><p>Every official rulebook, syllabus, exam and policy from CLRG, An Chomhdháil, WIDA, CRN and CRDM, explained in plain words and side by side.</p>${window.PID_PAY ? PID_PAY.lockHtml("library") : '<span class="chip gold">Coming soon</span>'}</div>
        <a class="btn ghost block" href="#/rules" style="margin-top:12px">Back to Rules</a>`;
    }

    A.ext.library = function (parts, q) {
      if (parts[1] === "preview") { try { localStorage.setItem(LOCK_KEY, "preview"); } catch (x) { /* */ } location.replace("#/library"); }
      if (st.org === null) { const o = A.S().profile && A.S().profile.org; st.org = ORGS.some((x) => x.id === o) ? o : ""; }
      const base = { title: "Library", tab: "rules", back: true };
      if (!open()) return Object.assign(base, { html: locked() });
      let html;
      if (parts[1] === "cat") html = category(parts[2]);
      else if (parts[1] === "doc") html = doc(parts[2]);
      else html = home();
      return Object.assign(base, {
        html: `<div class="lib">${html}</div>`,
        after() {
          document.querySelectorAll("[data-lib-org]").forEach((b) => b.addEventListener("click", () => { st.org = b.dataset.libOrg; A.rerender(); }));
          const inp = document.querySelector("[data-lib-q]");
          if (inp) inp.addEventListener("input", () => {
            st.q = inp.value; const pos = inp.selectionStart; A.rerender();
            const n = document.querySelector("[data-lib-q]"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* */ } }
          });
        }
      });
    };
    A.ext.libraryLink = () => `<a class="card lib-link" href="#/library"><span aria-hidden="true">📚</span><span><strong>Library</strong><span class="small muted">Every official document, explained</span></span><span aria-hidden="true">›</span></a>`;
  };
  window.PID_LIBRARY.DOCS = DOCS; window.PID_LIBRARY.CATS = CATS; // for tests
})();
