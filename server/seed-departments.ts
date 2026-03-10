import * as crypto from 'crypto';
import { storage } from './storage';

async function seedDepartmentUsers() {
  const departments = [
    { email: 'police@resqlink.ai', name: 'Police Officer', department: 'police' },
    { email: 'fire@resqlink.ai', name: 'Fire Chief', department: 'fire' },
    { email: 'ambulance@resqlink.ai', name: 'Ambulance Officer', department: 'ambulance' },
    { email: 'women@resqlink.ai', name: 'Women Helpline Officer', department: 'women_helpline' },
    { email: 'child@resqlink.ai', name: 'Child Helpline Officer', department: 'child_helpline' },
    { email: 'disaster@resqlink.ai', name: 'Disaster Manager', department: 'disaster' },
  ];

  console.log('🌱 Seeding department users...');

  for (const dept of departments) {
    try {
      // Check if user exists
      const existing = await storage.getUserByEmail(dept.email);
      if (existing) {
        console.log(`✓ ${dept.email} already exists (dept: ${dept.department})`);
        continue;
      }

      // Create new user with department
      const newUser = await storage.createUser({
        email: dept.email,
        password: 'demo123', // Simple demo password
        name: dept.name,
        role: 'department_officer',
        department: dept.department,
      });

      console.log(`✓ Created ${dept.email} (${dept.name}) - ${dept.department}`);
    } catch (err) {
      console.error(`✗ Failed to create ${dept.email}:`, err);
    }
  }

  console.log('✓ Department user seeding complete');
}

seedDepartmentUsers().catch(console.error);
