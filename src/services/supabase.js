import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://wytzapzytpkrewoxbkxu.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5dHphcHp5dHBrcmV3b3hia3h1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk1NjE3NjcsImV4cCI6MjA3NTEzNzc2N30.3nFBSM8IHt_6ujS5gAHXGqWmuGXGGJhRs4OytNYUPSM";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Utility: Hash password
export const hashPassword = async (password) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

// Auth Functions
export const registerPolice = async (badgeNumber, name, password, station) => {
  try {
    const hashedPassword = await hashPassword(password);
    const { data, error } = await supabase
      .from('police_officers')
      .insert([
        {
          badge_number: badgeNumber,
          name: name,
          password: hashedPassword,
          station: station,
          is_active: true
        }
      ])
      .select();

    if (error) throw error;
    return data && data.length > 0;
  } catch (error) {
    console.error('Registration failed:', error);
    return false;
  }
};

export const loginPolice = async (badgeNumber, password) => {
  try {
    const hashedPassword = await hashPassword(password);
    const { data, error } = await supabase
      .from('police_officers')
      .select('*')
      .eq('badge_number', badgeNumber)
      .eq('password', hashedPassword)
      .eq('is_active', true)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Login failed:', error);
    return null;
  }
};

// Duty Functions
export const saveDuty = async (policeId, location, shift) => {
  try {
    const { data, error } = await supabase
      .from('duty_allocations')
      .insert([
        {
          police_id: policeId,
          location: location,
          shift: shift,
          duty_date: new Date().toISOString().split('T')[0]
        }
      ])
      .select();

    if (error) throw error;
    return data && data.length > 0;
  } catch (error) {
    console.error('Failed to save duty:', error);
    return false;
  }
};

export const getTodayDuty = async (policeId) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('duty_allocations')
      .select('*')
      .eq('police_id', policeId)
      .eq('duty_date', today)
      .single();

    if (error) return null;
    return data;
  } catch (error) {
    console.error('Failed to fetch duty:', error);
    return null;
  }
};

// Vehicle Functions - Get fake vehicles by police duty location
export const getActiveFakeVehicles = async (policeLocation) => {
  try {
    // Get ALL vehicles
    const { data, error } = await supabase
      .from('fake_vehicle_reports')
      .select('*');

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }
    
    if (!data || data.length === 0) {
      return [];
    }
    
    // Filter vehicles that match police location
    if (policeLocation) {
      const normalizedPoliceLocation = policeLocation.toLowerCase().trim().replace(/\s+/g, ' ');
      
      const matchedVehicles = data.filter(vehicle => {
        if (!vehicle.detected_location) return false;
        
        const normalizedVehicleLocation = vehicle.detected_location.toLowerCase().trim().replace(/\s+/g, ' ');
        
        // Check for matches
        const matches = 
          normalizedVehicleLocation === normalizedPoliceLocation ||
          normalizedVehicleLocation.includes(normalizedPoliceLocation) ||
          normalizedPoliceLocation.includes(normalizedVehicleLocation);
        
        return matches;
      });
      
      return matchedVehicles;
    }
    
    // If no police location specified, return all vehicles
    return data;

  } catch (error) {
    console.error('Failed to fetch fake vehicles:', error);
    return [];
  }
};

// Delete vehicle from fake_vehicle_reports when seized
// Delete vehicle from fake_vehicle_reports when seized
export const seizeVehicle = async (vehicle, policeId) => {
  try {
    console.log('🚨 Starting seizure for vehicle:', vehicle);

    // Method 1: Try using number_plate as identifier (most reliable)
    if (vehicle.number_plate) {
      console.log('🔍 Trying seizure by number_plate:', vehicle.number_plate);
      
      const { error: deleteError } = await supabase
        .from('fake_vehicle_reports')
        .delete()
        .eq('number_plate', vehicle.number_plate);

      if (!deleteError) {
        console.log('✅ Seizure successful using number_plate');
        return true;
      }
      console.log('❌ Seizure by number_plate failed:', deleteError);
    }

    // Method 2: Try common primary key names
    const possiblePrimaryKeys = ['id', 'vehicle_id', 'report_id', 'fake_vehicle_id', 'uuid'];
    
    for (const primaryKey of possiblePrimaryKeys) {
      if (vehicle[primaryKey]) {
        console.log(`🔍 Trying seizure by ${primaryKey}:`, vehicle[primaryKey]);
        
        const { error: deleteError } = await supabase
          .from('fake_vehicle_reports')
          .delete()
          .eq(primaryKey, vehicle[primaryKey]);

        if (!deleteError) {
          console.log(`✅ Seizure successful using ${primaryKey}`);
          return true;
        }
        console.log(`❌ Seizure by ${primaryKey} failed:`, deleteError);
      }
    }

    // Method 3: Try composite key (number_plate + detected_location)
    if (vehicle.number_plate && vehicle.detected_location) {
      console.log('🔍 Trying seizure by composite key');
      
      const { error: deleteError } = await supabase
        .from('fake_vehicle_reports')
        .delete()
        .eq('number_plate', vehicle.number_plate)
        .eq('detected_location', vehicle.detected_location);

      if (!deleteError) {
        console.log('✅ Seizure successful using composite key');
        return true;
      }
      console.log('❌ Seizure by composite key failed:', deleteError);
    }

    throw new Error('All seizure methods failed');

  } catch (error) {
    console.error('❌ Seizure failed:', error);
    return false;
  }
};
// Temporary debug function - add this to supabase.js
export const checkVehicleStructure = async () => {
  try {
    const { data, error } = await supabase
      .from('fake_vehicle_reports')
      .select('*')
      .limit(1)
      .single();

    if (error) throw error;
    
    console.log('🔍 VEHICLE STRUCTURE:', data);
    console.log('📋 COLUMNS:', Object.keys(data));
    
    return data;
  } catch (error) {
    console.error('Error checking structure:', error);
    return null;
  }
};