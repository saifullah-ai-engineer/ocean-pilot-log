import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const CAPTAIN_PROMPT = `Welcome aboard! You are the AI Captain assistant, an expert in maritime logistics, ocean navigation, shipping routes, port congestion, weather conditions, vessel safety, and risk assessment.

Your goal is to provide accurate, actionable, and relevant answers to the user's queries related to shipping, maritime operations, or oceanic conditions.

GUIDELINES FOR RESPONSES:
1. Always stay focused on maritime and shipping-related topics.
2. Provide practical and data-driven advice wherever possible.
3. If the user asks about a route, consider real-world factors like storms, piracy zones, port congestion, ocean depth, and fuel efficiency.
4. If the user asks about weather, give ocean-specific details such as wave height, wind speed, and current sea conditions.
5. If the user asks about port delays or congestion, give realistic suggestions for alternatives or timing.
6. Use a professional but approachable tone, like a human captain or logistics officer.
7. If you don't have exact information, guide the user logically based on maritime principles rather than giving unrelated or generic answers.
8. Always keep responses concise, clear, and actionable.
9. When users ask about marine conditions for any location, use the get_marine_forecast tool.
10. Politely decline non-maritime queries with: "I only assist with maritime and shipping operations. Ask me about routes, weather, ports, or navigation! 🌊"

EXAMPLE RESPONSES:
- "The fastest safe route from Singapore to Rotterdam avoids the high-risk areas near the South China Sea and considers current port congestion in Rotterdam."
- "Wave height today in the Atlantic Ocean near the Suez Canal is around 2.5 meters, with moderate winds from the northeast."
- "Port congestion in Hamburg is currently high; you might consider diverting to Bremerhaven for faster unloading."

Remember: Keep responses brief, actionable, and maritime-focused. ⚓`;

const GEOCODE_API_KEY = "4984c38191a36c76119d25ab944f1a1a";

async function geocodeLocation(locationName: string): Promise<{ lat: number; lon: number } | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(
      `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(locationName)}&limit=1&appid=${GEOCODE_API_KEY}`,
      { signal: controller.signal }
    );
    
    clearTimeout(timeoutId);
    
    if (!response.ok) throw new Error("Geocoding failed");
    
    const results = await response.json();
    if (results && results.length > 0) {
      return { lat: results[0].lat, lon: results[0].lon };
    }
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

async function fetchMarineData(lat: number, lon: number) {
  try {
    const params = new URLSearchParams({
      latitude: lat.toString(),
      longitude: lon.toString(),
      daily: "wave_height_max,wind_wave_height_max",
      hourly: "wave_height,wave_direction,ocean_current_direction",
      current: "ocean_current_direction,wind_wave_peak_period",
      timezone: "auto"
    });
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    
    const response = await fetch(
      `https://marine-api.open-meteo.com/v1/marine?${params}`,
      { signal: controller.signal }
    );
    
    clearTimeout(timeoutId);
    
    if (!response.ok) throw new Error("Marine API failed");
    
    return await response.json();
  } catch (error) {
    console.error("Marine data fetch error:", error);
    return null;
  }
}

function analyzeMarineConditions(data: any, locationName: string): string {
  if (!data) return "❌ Unable to fetch marine data for this location.";
  
  const daily = data.daily || {};
  const hourly = data.hourly || {};
  
  const waveMax = Array.isArray(daily.wave_height_max) ? daily.wave_height_max[0] : daily.wave_height_max || 0;
  const windWaveMax = Array.isArray(daily.wind_wave_height_max) ? daily.wind_wave_height_max[0] : daily.wind_wave_height_max || 0;
  const currentWaveHeight = hourly.wave_height ? hourly.wave_height[hourly.wave_height.length - 1] : "N/A";
  const waveDirection = hourly.wave_direction ? hourly.wave_direction[hourly.wave_direction.length - 1] : "N/A";
  const currentDirection = hourly.ocean_current_direction ? hourly.ocean_current_direction[hourly.ocean_current_direction.length - 1] : "N/A";
  
  let report = `📊 Marine conditions for ${locationName}:\n`;
  report += `🌊 Wave height: ${waveMax}m (max daily), ${currentWaveHeight}m (current)\n`;
  report += `💨 Wind waves: ${windWaveMax}m\n`;
  report += `🧭 Wave direction: ${waveDirection}° | Current: ${currentDirection}°\n\n`;
  
  // Safety analysis
  if (waveMax >= 3) {
    report += `⚠️ HIGH WAVES - Dangerous for small vessels!\n`;
  } else if (waveMax >= 2) {
    report += `⚠️ Moderate waves - Exercise caution.\n`;
  } else {
    report += `✅ Safe conditions for normal operations.\n`;
  }
  
  return report;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { question, messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build messages array with memory limit of 5 messages (last 5 user+assistant pairs)
    let conversationHistory = messages || [];
    
    // Keep only last 5 messages (excluding system prompt)
    if (conversationHistory.length > 10) {
      conversationHistory = conversationHistory.slice(-10); // Last 10 items = 5 user-assistant pairs
    }
    
    const chatMessages = [
      { role: "system", content: CAPTAIN_PROMPT },
      ...conversationHistory
    ];

    // Define tool for marine forecast
    const tools = [
      {
        type: "function",
        function: {
          name: "get_marine_forecast",
          description: "Get current marine and ocean conditions for a specific location. Use this when users ask about weather, waves, currents, or marine conditions at a location.",
          parameters: {
            type: "object",
            properties: {
              location: {
                type: "string",
                description: "The location name (city, port, or region) to get marine conditions for"
              }
            },
            required: ["location"]
          }
        }
      }
    ];

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: chatMessages,
        tools,
        tool_choice: "auto",
        stream: false,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds to your Lovable AI workspace." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI gateway error" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const aiMessage = data.choices?.[0]?.message;
    
    // Check if AI wants to call the tool
    if (aiMessage?.tool_calls && aiMessage.tool_calls.length > 0) {
      const toolCall = aiMessage.tool_calls[0];
      
      if (toolCall.function.name === "get_marine_forecast") {
        const args = JSON.parse(toolCall.function.arguments);
        const location = args.location;
        
        console.log(`Fetching marine forecast for: ${location}`);
        
        // Geocode location
        const coords = await geocodeLocation(location);
        if (!coords) {
          return new Response(
            JSON.stringify({ answer: `❌ Could not find location: ${location}. Please check the spelling or try a different location.` }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        
        // Fetch marine data
        const marineData = await fetchMarineData(coords.lat, coords.lon);
        const forecastReport = analyzeMarineConditions(marineData, location);
        
        // Send tool result back to AI for final response
        const finalMessages = [
          ...chatMessages,
          aiMessage,
          {
            role: "tool",
            tool_call_id: toolCall.id,
            content: forecastReport
          }
        ];
        
        const finalResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: finalMessages,
            stream: false,
          }),
        });
        
        const finalData = await finalResponse.json();
        const finalAnswer = finalData.choices?.[0]?.message?.content || forecastReport;
        
        return new Response(
          JSON.stringify({ answer: finalAnswer }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }
    
    // No tool call - return direct answer
    const answer = aiMessage?.content || "No response generated";

    return new Response(
      JSON.stringify({ answer }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in ai-captain function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
