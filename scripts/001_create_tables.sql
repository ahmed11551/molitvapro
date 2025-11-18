-- Create profiles table for user information
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
  birth_date DATE NOT NULL,
  bulugh_age INTEGER NOT NULL DEFAULT 15,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create prayer_tracker table
CREATE TABLE IF NOT EXISTS public.prayer_tracker (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prayer_date DATE NOT NULL,
  fajr BOOLEAN DEFAULT FALSE,
  dhuhr BOOLEAN DEFAULT FALSE,
  asr BOOLEAN DEFAULT FALSE,
  maghrib BOOLEAN DEFAULT FALSE,
  isha BOOLEAN DEFAULT FALSE,
  witr BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  UNIQUE(user_id, prayer_date)
);

-- Create exclusions table for women's cycles and travel
CREATE TABLE IF NOT EXISTS public.exclusions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exclusion_type TEXT NOT NULL CHECK (exclusion_type IN ('haid', 'nifas', 'safar')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(user_id, exclusion_type, start_date)
);

-- Create prayer_debt table to store calculated debts
CREATE TABLE IF NOT EXISTS public.prayer_debt (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  fajr_debt INTEGER DEFAULT 0,
  dhuhr_debt INTEGER DEFAULT 0,
  asr_debt INTEGER DEFAULT 0,
  maghrib_debt INTEGER DEFAULT 0,
  isha_debt INTEGER DEFAULT 0,
  witr_debt INTEGER DEFAULT 0,
  total_debt INTEGER DEFAULT 0,
  last_calculated TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create repayment_schedule table
CREATE TABLE IF NOT EXISTS public.repayment_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  prayer_type TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Create social_shares table for sharing achievements
CREATE TABLE IF NOT EXISTS public.social_shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shared_with UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  share_type TEXT NOT NULL CHECK (share_type IN ('progress', 'milestone', 'achievement')),
  share_data JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT now()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_tracker ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exclusions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prayer_debt ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repayment_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_shares ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can delete their own profile" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- RLS Policies for prayer_tracker
CREATE POLICY "Users can view their own prayer records" ON public.prayer_tracker FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own prayer records" ON public.prayer_tracker FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own prayer records" ON public.prayer_tracker FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own prayer records" ON public.prayer_tracker FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for exclusions
CREATE POLICY "Users can view their own exclusions" ON public.exclusions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own exclusions" ON public.exclusions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own exclusions" ON public.exclusions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own exclusions" ON public.exclusions FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for prayer_debt
CREATE POLICY "Users can view their own debt" ON public.prayer_debt FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own debt" ON public.prayer_debt FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own debt" ON public.prayer_debt FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for repayment_schedule
CREATE POLICY "Users can view their own schedule" ON public.repayment_schedule FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own schedule" ON public.repayment_schedule FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own schedule" ON public.repayment_schedule FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own schedule" ON public.repayment_schedule FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for social_shares
CREATE POLICY "Users can view shares about them" ON public.social_shares FOR SELECT USING (auth.uid() = user_id OR auth.uid() = shared_with);
CREATE POLICY "Users can insert their own shares" ON public.social_shares FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create trigger for auto-creating profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, gender, birth_date, bulugh_age)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'gender', 'male'),
    (new.raw_user_meta_data ->> 'birth_date')::DATE,
    COALESCE((new.raw_user_meta_data ->> 'bulugh_age')::INTEGER, 15)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
