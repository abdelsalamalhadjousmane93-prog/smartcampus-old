/** Static information about the platform. Update the contact details before going to production. */
export const site = {
  name: 'SmartCampus',
  institution: 'ENSA Khouribga',
  university: 'Sultan Moulay Slimane University',
  address: 'ENSA Khouribga, Sultan Moulay Slimane University, Khouribga, Morocco',
  // Placeholder address (reserved example domain): replace with the real contact mailbox.
  contactEmail: 'contact@smartcampus.example.com',
  institutionalEmailDomain: 'usms.ac.ma',
  lastPolicyUpdate: '2026-12-15',
} as const

export const team = [
  { name: 'Soufiane ZEKAOUI', initials: 'SZ', roleKey: 'about.team.role.sz' },
  { name: 'Anas LAMHADDER', initials: 'AL', roleKey: 'about.team.role.al' },
  { name: 'Abdessalam LHAJ OSMAN', initials: 'AO', roleKey: 'about.team.role.ao' },
] as const
