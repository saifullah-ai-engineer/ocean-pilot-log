import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.80.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Fetch all active vessels
    const { data: vessels, error: fetchError } = await supabase
      .from('vessels')
      .select('*')
      .eq('status', 'Active');

    if (fetchError) throw fetchError;

    // Update positions for active vessels (simulate movement)
    const updates = vessels?.map(vessel => {
      // Simulate vessel movement based on heading
      // Speed: assume ~0.5 nautical miles in 30 seconds at cruising speed
      const speedKnots = parseFloat(vessel.speed.replace('kn', ''));
      const distanceNM = (speedKnots * 30) / 3600; // Distance in 30 seconds
      
      // Convert heading to radians
      const headingRad = (vessel.heading * Math.PI) / 180;
      
      // Calculate new position (rough approximation)
      // 1 degree latitude ≈ 60 nautical miles
      const deltaLat = (distanceNM * Math.cos(headingRad)) / 60;
      const deltaLon = (distanceNM * Math.sin(headingRad)) / (60 * Math.cos((vessel.lat * Math.PI) / 180));
      
      // Add some randomness to simulate realistic movement
      const randomLat = (Math.random() - 0.5) * 0.001;
      const randomLon = (Math.random() - 0.5) * 0.001;
      
      return {
        id: vessel.id,
        lat: parseFloat(vessel.lat) + deltaLat + randomLat,
        lon: parseFloat(vessel.lon) + deltaLon + randomLon,
      };
    }) || [];

    // Batch update all vessels
    for (const update of updates) {
      await supabase
        .from('vessels')
        .update({
          lat: update.lat,
          lon: update.lon,
        })
        .eq('id', update.id);
    }

    return new Response(
      JSON.stringify({
        success: true,
        updated: updates.length,
        message: `Updated ${updates.length} vessel positions`,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    console.error('Error updating vessel positions:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
