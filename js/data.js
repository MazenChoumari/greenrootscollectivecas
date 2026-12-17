// Content adapted from Greenroots Collective Proposal & Dossier v2.2.
window.GRC = {
  dossier: 'https://bit.ly/greenrootscollectiveproposal',
  signup: 'https://bit.ly/greenrootscollectivesignupform',

  /* ---------- roles: [tier, title, one line, duties, image, alt, caption] ---------- */
  roles: {
    dir:  ['Leadership', 'Executive Director', 'Sets the mission, designs the structure and approves every key decision.', ['Approves projects and partnerships', 'Writes the internal agreements', 'Speaks for GRC to school leadership'], 'c-mazen-circle', 'Mazen Choumari seated in a circle of younger students on the grass, their faces blurred', 'Mazen Choumari · Executive Director'],
    prog: ['Management team', 'Program Coordinator', 'Turns creative ideas into sessions younger students enjoy.', ['Builds session plans', 'Creates presentations', 'Prepares learning materials'], 'w-beds-hose', 'Raised beds angled along a path beside the colored fence', 'The beds the sessions are built around'],
    gard: ['Management team', 'Garden Coordinator', 'Looks after the garden itself.', ['Garden activities and upkeep', 'Layout and improvements', 'A space that stays tidy and fun'], 'g20', 'Tomato plants in a raised pallet-wood bed', 'The beds in full growth'],
    tech: ['Management team', 'Tech Coordinator', 'Runs the digital side of the organization.', ['Sign-ups and attendance', 'Online tools and records', 'Presentations and posters'], 'm-hugo', 'Hugo Torres in a patterned jacket, with trees behind', 'Hugo Torres · Tech Coordinator'],
    ops:  ['Operations team', 'Operations Leader', 'Makes sure everything is ready before the class arrives.', ['Prepares session materials', 'Manages supplies and equipment', 'Set-up and clean-up'], 'm-amgad', 'Amgad Almoutaz lifting a pallet on the grass', 'Amgad Almoutaz · Operations Leader'],
    gl:   ['Operations team', 'Garden Leader', 'Keeps garden sessions flowing.', ['Activity flow and timing', 'Guides groups through tasks', 'Keeps gardening engaging'], 'sowing-960', 'Hands working together with seedlings', 'Working the beds together'],
    sl:   ['Operations team', 'Sessions Leader', 'Supports younger students directly during sessions.', ['Assists with club sessions', 'Keeps an eye on the group', 'A calm, organized space'], 'w-beds-bench', 'A sunlit path between raised beds with wooden benches', 'Benches and beds, ready for a class'],
    rl:   ['Operations team', 'Relations Leader', 'The friendly voice of the session.', ['Presents activities', 'Explains tasks clearly', 'Keeps participation and energy up'], 'w-beds-dark', 'Raised beds under a blue sky with benches at the end of the path', 'The welcome starts at the path'],
    part: ['Community', 'ESO & Bachillerato participants', 'Join through the sign-up form: the volunteers and the future leaders.', ['Support sessions', 'Volunteer at least once a week', 'Can grow into leadership roles'], 'm-chengji', 'Chengjie Zhao smiling beside a recycling bin', 'Chengjie Zhao · Member'],
    prim: ['Community', 'Primary members', 'Kindergarten to Grade 6: the members who learn in the garden.', ['Visit with their class and teacher', 'Rotate weekly', 'Guided by older students'], 'c-class2', 'Primary students holding up paper flower artworks, faces blurred', 'Younger students making and playing']
  },

  /* ---------- pathways: [title, tag, summary, steps, image, alt] ---------- */
  pathways: [
    ['Management team', 'By invitation', 'Four to five students, chosen directly by the Executive Director.',
      ['No public form: invitation only', 'One to two years of commitment', 'A signed agreement with an early-exit clause', 'Direct accountability to the Director'], 'p-papers', 'Printed team member agreements laid out beside a laptop'],
    ['Operations team', 'By reliability', 'Experienced club members who have shown they can be relied on.',
      ['Prove reliability as a club member', 'A face-to-face talk with the Director', 'A signed agreement', 'Two weeks shadowing the current role'], 'c-class2', 'Older students presenting a Greenroots activity to a primary class, faces blurred'],
    ['ESO / Bach member', 'Open sign-up', 'Open to older students through the official online form.',
      ['Fill in the form: year, tutor, availability', 'Accept the terms of participation', 'Management confirms a place', 'Join the weekly rota'], 'p-join', 'The Join Us poster with a QR code'],
    ['Primary class', 'Through teachers', 'Younger students join through their teachers and the timetable.',
      ['A class visit is scheduled', 'The teacher comes along', 'Older leaders run the session', 'Every class rotates through the term'], 'c-circle2', 'A circle of younger students on the grass, faces blurred']
  ],

  /* ---------- club session ---------- */
  session: [
    ['Prepare', 'Management picks the focus of the week. Operations leaders arrive early to set out tools, materials and the space.'],
    ['Welcome', 'The class is greeted, split into small groups and given the tasks. Older volunteers guide and model good habits.'],
    ['Garden work', 'Watering, composting, tidying beds and paths, then planting or harvesting, so every child sees the results.'],
    ['Create & play', 'Environmental art with natural materials, team challenges, short videos or a mini presentation.'],
    ['Wrap up', 'Tools and area are cleaned together. Leaders record what was done and what next week needs.']
  ],

  /* ---------- systems: [no, title, text, link label, href] ---------- */
  systems: [
    ['01', 'Sign-ups', 'One online form for every member, with year, tutor, email and availability.', 'Open the sign-up form', 'https://bit.ly/greenrootscollectivesignupform'],
    ['02', 'Attendance', 'A central record of who came, who was away and who covers.', 'Read it in the dossier', 'https://bit.ly/greenrootscollectiveproposal'],
    ['03', 'Session plans', 'Every session is written down first, so any trained leader can run it.', 'See the club chapter', '#club'],
    ['04', 'Agreements', 'Team Member Agreements with an early-exit process, signed before anyone leads.', 'Read the pathways', '#pathways'],
    ['05', 'Recognition', 'Lanyards and certificates reward long-term commitment, not one-off attendance.', 'Read it in the dossier', 'https://bit.ly/greenrootscollectiveproposal'],
    ['06', 'The garden plan', 'The working sketch records bed positions, paths, compost and work tables.', 'Open the garden plan', '#garden-plan'],
    ['07', 'Budget', 'An estimated €306.59 for the pilot: soil, fasteners, seeds and stakes.', 'Budget in the dossier', 'https://bit.ly/greenrootscollectiveproposal'],
    ['08', 'Hand-over', 'New leaders shadow for two weeks, so no single person is the system.', 'Browse the library', '#library']
  ],

  /* ---------- CAS outcomes: [title, text, evidence anchor, evidence label, image, alt] ---------- */
  outcomes: [
    ['Identify own strengths and develop areas for growth', 'Founding GRC meant learning to lead, delegate and handle pressure. Strengths: planning and organizing. Growth area: trusting others to carry work.', 'origin', 'Founding Log', 'm-mazen', 'Mazen Choumari behind a stack of salvaged pallets'],
    ['Undertake challenges and develop new skills', 'Building a garden from pallets, running weekly sessions for young children, designing a website and writing agreements were all new.', 'build', 'Build Log', 'b-frames', 'A new pallet bed frame going together beside the first beds'],
    ['Initiate and plan a CAS experience', 'Weeks of proposals, a mapped site, meetings with school leadership, a budget of about €306 and a timeline, all before construction started.', 'build', 'The Build Log', 'p-papers', 'Printed Team Member Agreements beside the Greenroots website on a laptop'],
    ['Show commitment and perseverance', 'The build ran across a full school year, through weather, exam periods and changing team members.', 'garden', 'The finished garden', 'g23', 'Raised beds with a worn timber edge beside a gravel path'],
    ['Work collaboratively', 'Thirteen beds, two teams and one club, with the work divided, cover arranged when someone was missing and roles handed over.', 'team', 'The team', 'club-path', 'A student group beside the work tables, faces blurred'],
    ['Engage with issues of global significance', 'SDG 13 Climate Action and SDG 4 Quality Education, worked on locally through green space, food growing and environmental education.', 'impact', 'Impact', 'g17', 'Rows of raised beds seen from the path'],
    ['Consider the ethics of choices and actions', 'Reused pallets, safe paths for younger students, teacher supervision and signs that keep foot traffic off the beds.', 'club', 'The club', 'b-signs', 'Printed Caution and Do Not Enter signs on bare soil']
  ],

  /* ---------- garden plan features: [title, dimensions, note] ---------- */
  garden: {
    central: ['Central bed', ['4.3 m long', '60 cm wide', '15 cm high'], 'Dossier measurements. The notebook sketch gives about 4 m.'],
    side: ['Long side beds', ['5.6 m + 5.8 m', 'almost 70 cm wide'], 'Dossier: two beds. The sketch draws one bed of about 11.4 m, 90 cm wide.'],
    small: ['Small beds', ['10 beds', '≈ 1.2 m × 60 cm', '15 cm high'], 'Aligned in rows to leave clear walking paths.'],
    compost: ['Compost bin', ['Heavy-duty bin'], 'Turns garden waste into new soil. The dossier gives no size.'],
    tables: ['Work tables', ['2 tables', 'shelves underneath'], 'A potting and workshop zone. The dossier gives no size.']
  }
};
