/* ==========================================================================
   Greenroots Collective — content data
   Facts here come from the GRC Proposal & Dossier (Version 2.2) and the
   team pages of that document. Prices and the replication model are the
   working model stated in the dossier, not an offer.
   ========================================================================== */
window.GRC = {
  sections: [
    ['#gap', 'The gap', 'Why the project exists'],
    ['#origin', 'Origin', 'How one student started it'],
    ['#build', 'The build', 'Plan, clear, build, plant'],
    ['#garden', 'The garden', 'The finished space and its plan'],
    ['#org', 'The team', 'Roles and structure'],
    ['#join', 'Pathways', 'Four ways to take part'],
    ['#club', 'The club', 'Weekly sessions'],
    ['#systems', 'Systems', 'What keeps it running'],
    ['#impact', 'Impact', 'Results so far'],
    ['#next', 'What’s next', 'The replication plan'],
    ['#gallery', 'Photo wall', 'In the garden'],
    ['#library', 'Library', 'Documents and links'],
    ['#cas', 'CAS', 'Learning outcomes']
  ],

  /* ---------- garden blueprint ---------- */
  blueprint: {
    center: ['Central bed', '4.4 m', 'About 60 cm wide and raised roughly 15 cm. It sits in the middle of the top half of the garden with its own drip line.'],
    long:   ['Long bed', '11.4 m', 'The backbone of the garden: one long strip along the right wall, running from the entrance to the far end.'],
    beds:   ['Small beds', '13 total', 'Smaller beds roughly 1.2 m long and 60 cm wide, aligned in rows so a whole class can work side by side.'],
    compost:['Compost', '1 bin', 'Where garden waste turns into next season’s soil. Students add material after every session.'],
    tables: ['Work tables', '2 tables', 'Where tools are laid out, seeds are counted and students sit to write, draw or reflect.'],
    water:  ['Water point', 'Drip line', 'The water point feeds a drip line that runs along the beds, so watering takes minutes, not a lesson.']
  },

  /* ---------- roles ---------- */
  roles: {
    dir:  ['Leadership', 'Executive Director', 'Founder. Sets the mission, designs the structure and approves every key decision.', ['Approves projects, partnerships and club operations', 'Writes the internal contracts and terms', 'Represents GRC to school leadership'], 'portrait'],
    prog: ['Management team', 'Program Coordinator', 'Plans the activities and turns creative ideas into meaningful learning experiences.', ['Builds and standardises session plans', 'Creates engaging presentations', 'Prepares educational materials'], 'lesson'],
    gard: ['Management team', 'Garden Coordinator', 'Looks after the garden itself.', ['Manages garden activities and maintenance', 'Designs layout and improvements', 'Keeps the space organised, clean and fun to learn in'], 'tomatoes'],
    tech: ['Management team', 'Tech Coordinator', 'Runs the digital side of the organisation.', ['Manages online tasks and digital tools', 'Handles sign-ups and attendance', 'Supports presentations and communications'], 'session'],
    ops:  ['Operations team', 'Operations Leader', 'Makes sure everything is ready before the class arrives.', ['Prepares all session materials in advance', 'Manages supplies and equipment', 'Helps with set-up and clean-up'], 'frames'],
    gl:   ['Operations team', 'Garden Leader', 'Keeps garden sessions flowing.', ['Supports activity flow and timing', 'Guides groups during tasks', 'Makes every gardening programme engaging'], 'watering'],
    sl:   ['Operations team', 'Sessions Leader', 'Supports students directly during sessions.', ['Assists with club sessions', 'Keeps an eye on the group', 'Maintains a calm, organised environment'], 'circle'],
    rl:   ['Operations team', 'Relations Leader', 'The friendly voice of the session.', ['Presents activities and explains tasks', 'Supports communication with students', 'Encourages real participation and keeps energy up'], 'talk'],
    part: ['Community', 'ESO & Bachillerato participants', 'Join through the sign-up form. The volunteer workforce and the pool of future leaders.', ['Support sessions and guide younger students', 'Volunteer at least once a week', 'Can grow into Management or Operations roles'], 'kids'],
    prim: ['Community', 'Primary members', 'Kindergarten and Grades 1–6. The main members who learn in the garden.', ['Visit through their class and teachers', 'Rotate weekly so every child returns', 'Supported by ESO and Bachillerato leaders'], 'kneel']
  },

  /* ---------- pathways ---------- */
  pathways: [
    ['Management team',
      'The strategic core. Normally four to five students and there is no public form. The Executive Director selects members directly for integrity, long-term commitment, timetable fit and the ability to represent GRC professionally.',
      ['Invitation only: no application form', 'Long-term commitment, one to two years', 'Sign a physical agreement with an early-exit clause', 'Direct accountability to the Director']],
    ['Operations team',
      'The technical backbone. Candidates come from experienced club members who have shown reliability. Places are limited to around four or five students.',
      ['Prove reliability as a club member', 'Face-to-face talk with the Director', 'Sign a physical agreement', 'Shadow the current role for two weeks before stepping up']],
    ['ESO / Bach member',
      'Open to older students through the official online sign-up form, shared on the website, in presentations and on posters.',
      ['Fill in the form: name, year, tutor, email, availability', 'Accept the terms of participation', 'Management reviews capacity and confirms a place', 'Join the weekly session rota']],
    ['Primary class',
      'Younger students join through teachers and the timetable instead of individual applications. All agreements and decisions stay with older students.',
      ['Class visit scheduled in advance', 'Teacher accompanies the class', 'ESO and Bach leaders run the session', 'Every class rotates through the term']]
  ],

  /* ---------- club session ---------- */
  session: [
    ['Prepare', 'Management picks the focus of the week and operations leaders arrive early to set up tools, materials and the space.', 'frames'],
    ['Welcome', 'Leaders greet the class, split them into small groups and explain the tasks. Older volunteers guide and model behaviour.', 'talk'],
    ['Garden work', 'Watering, composting, tidying beds and paths and seasonal planting or harvesting, so children see the results of their work.', 'watering'],
    ['Create & play', 'Environmental art with natural materials, games, team challenges, short videos or a mini presentation linked to the week.', 'lesson'],
    ['Wrap up', 'Everyone helps clean the tools and area. Leaders record what was done and what is needed next week.', 'circle']
  ],

  classes: ['Kinder', '1º A', '1º B', '2º A', '2º B', '3º A', '3º B', '4º A', '4º B', '5º A', '5º B', '6º A', '6º B'],

  /* ---------- systems ---------- */
  systems: [
    ['01', 'Sign-ups', 'One online form for every member, with year, tutor, email and availability.', 'w2'],
    ['02', 'Attendance', 'A central record of who came, who was away and who covers when someone is missing.', 'w2'],
    ['03', 'Session plans', 'Every session is written down before it happens, so any trained leader can run it.', 'w2'],
    ['04', 'Agreements', 'Team Member Agreements with an early-exit process, signed before anyone leads.', 'w3'],
    ['05', 'Recognition', 'Lanyards and certificates reward long-term commitment instead of one-off attendance.', 'w3'],
    ['06', 'The garden plan', 'Bed sizes, paths and the drip-line layout are documented and repeatable.', 'w2'],
    ['07', 'Budget', 'Around €306 of materials for the first build, mostly soil, seeds and screws.', 'w2'],
    ['08', 'Hand-over', 'New leaders shadow for two weeks, so no single person is the system.', 'w2']
  ],

  /* ---------- strategy ---------- */
  strategy: {
    SWOT: [
      ['Strengths', ['Layered governance with clear roles', 'Strong system design: timetable, role descriptions, session flow', 'A clear brand filling a visible gap', 'Formal tools: sign-ups, records, communication', 'High potential to shape school culture']],
      ['Weaknesses', ['Small core team carrying most of the work', 'Limited formal recognition for volunteers', 'Dependence on a few key people', 'Documentation takes time away from the garden']],
      ['Opportunities', ['Globe Educate network for replication', 'School SDG policy support', 'Partner NGOs and local organisations', 'Other schools asking to copy the model']],
      ['Threats', ['Volunteer fatigue in exam periods', 'Timetable pressure on sessions', 'Weather and seasonality', 'Scepticism from adults who see it as a hobby']]
    ],
    PEST: [
      ['Political', ['School SDG policies back student green projects', 'Globe Educate network gives a path to expand', 'Teachers backed by detailed proposals']],
      ['Economic', ['Low-cost build using recycled materials', 'Student volunteers, no paid labour', 'Local sponsorship potential for tools']],
      ['Social', ['Growing student interest in climate action', 'Teachers want real examples for lessons', 'Parents value visible green space']],
      ['Technological', ['Online sign-ups and attendance records', 'Digital branding, posters and this website', 'Photos and short video for evidence']]
    ],
    Risks: [
      ['Leadership cover', ['Director delegates weekly sessions', 'Decisions shared across the team', 'New leaders shadow for two weeks']],
      ['Operations continuity', ['Any trained member can cover a session', 'Timetable shows coverage gaps', 'Make-up sessions authorised']],
      ['Volunteer depth', ['50+ tracked participants across ESO and Bachillerato', 'Losing one person never stops the club', 'Pipeline of new members each term']],
      ['Reputation', ['Written standards for every session', 'Private reporting channel for concerns', 'Three-step process: warning, probation, removal']]
    ]
  },

  /* ---------- CAS ---------- */
  outcomes: [
    ['Identify own strengths and develop areas for growth', 'Founding GRC meant learning to lead, delegate and handle pressure. Strengths: planning and organising. Growth area: trusting others to carry work instead of doing everything alone.'],
    ['Demonstrate that challenges have been undertaken, developing new skills', 'Building a garden from pallets, running weekly sessions for young children, designing a website and writing agreements were all new skills.'],
    ['Demonstrate how to initiate and plan a CAS experience', 'Weeks of proposals, a mapped site, meetings with school leadership, a budget of about €306 and a timeline, all before construction started.'],
    ['Show commitment to and perseverance in CAS experiences', 'The build ran across a full school year, through weather, exam periods and changing team members.'],
    ['Demonstrate the skills and recognise the benefits of working collaboratively', 'Thirteen beds, two teams and one club, all run by students who had to divide work, cover for each other and hand over roles.'],
    ['Engage with issues of global significance', 'SDG 13 Climate Action and SDG 4 Quality Education, worked on locally: green space, food growing and environmental education.'],
    ['Recognise and consider the ethics of choices and actions', 'Every choice about materials, water, cost and who gets to use the garden is written down, debated and reviewed.']
  ],

  /* ---------- photo wall ---------- */
  wall: [
    ['planted', 'The garden in growth'],
    ['tomatoes', 'Staked tomatoes'],
    ['sowing', 'Small hands, small seeds'],
    ['bench', 'Work tables at dusk'],
    ['kids', 'Primary students'],
    ['bedsready', 'Soil going in'],
    ['marking', 'Marking out'],
    ['circle', 'Circle time'],
    ['recycle', 'Recycling drive'],
    ['session', 'A session inside'],
    ['emptybeds', 'Frames built'],
    ['lesson', 'The Magic of Plants']
  ]
};
