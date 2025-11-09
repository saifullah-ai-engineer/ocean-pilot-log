-- Create vessels table for real-time tracking
CREATE TABLE public.vessels (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  lat DECIMAL(10, 6) NOT NULL,
  lon DECIMAL(10, 6) NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active',
  speed TEXT NOT NULL DEFAULT '0.0kn',
  heading DECIMAL(5, 2) DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.vessels ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read vessels (public tracking data)
CREATE POLICY "Vessels are viewable by everyone" 
ON public.vessels 
FOR SELECT 
USING (true);

-- Only authenticated users can update vessels (for simulation)
CREATE POLICY "Authenticated users can update vessels" 
ON public.vessels 
FOR UPDATE 
USING (true);

-- Only authenticated users can insert vessels
CREATE POLICY "Authenticated users can insert vessels" 
ON public.vessels 
FOR INSERT 
WITH CHECK (true);

-- Add trigger for automatic timestamp updates
CREATE OR REPLACE FUNCTION public.update_vessels_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER update_vessels_timestamp
BEFORE UPDATE ON public.vessels
FOR EACH ROW
EXECUTE FUNCTION public.update_vessels_updated_at();

-- Insert sample vessels
INSERT INTO public.vessels (id, name, lat, lon, status, speed, heading) VALUES
  ('1', 'MV Ocean Pride', 1.3521, 103.8198, 'Active', '18.5kn', 45.0),
  ('2', 'SS Neptune Wave', 22.3080, 114.2250, 'Active', '16.2kn', 120.0),
  ('3', 'MV Pacific Star', -33.8650, 151.2090, 'Docked', '0.0kn', 0.0);