import os
import random
import google.generativeai as genai
from app.config import GEMINI_API_KEY

# Configure Gemini if key is provided
if GEMINI_API_KEY:
    try:
        genai.configure(api_key=GEMINI_API_KEY)
        print("Gemini API configured successfully for AI Fitness Coach.")
    except Exception as e:
        print(f"Error configuring Gemini: {e}")

# Fallback responses dictionary containing highly detailed advice
FALLBACK_DATABASE = {
    "technique": [
        "### 🏋️‍♂️ Mastering Exercise Technique\n\nProper form is critical to target the right muscles and prevent injury. Here are the core guidelines:\n\n1. **Control the Tempo**: Avoid using momentum. Spend 2 seconds on the concentric phase (lifting) and 3 seconds on the eccentric phase (lowering).\n2. **Full Range of Motion (ROM)**: Perform the full movement. For instance, in squats, lower until your thighs are parallel to the floor, unless mobility constraints prevent it.\n3. **Mind-Muscle Connection**: Focus your attention on the muscle you are targeting. Squeeze it at the peak of the contraction.\n4. **Maintain Spinal Alignment**: In deadlifts, squats, and rows, keep a neutral spine. Do not round your lower back.",
        "### 🧘 Form & Posture Check\n\nPerfecting your technique is an ongoing journey. Check these three points during every set:\n\n* **Foot Placement**: Ensure your feet are planted firmly on the floor or platform to create a stable base of support.\n* **Core Engagement**: Brace your core as if you are about to take a punch. This supports your lower spine.\n* **Breathing Pattern**: Inhale during the preparation/lowering phase and exhale on the exertion/lifting phase."
    ],
    "plan": [
        "### 📅 Structuring Your Workout Plan\n\nA balanced program depends on your fitness level and schedule:\n\n* **Beginner (2-3 days/week)**: A Full Body split is ideal. Focus on compound movements like squats, push-ups, rows, and overhead presses.\n* **Intermediate (3-4 days/week)**: An Upper/Lower split allows you to increase volume and intensity.\n* **Advanced (4-6 days/week)**: Push/Pull/Legs (PPL) or specialized splits enable high frequency and focused target training.\n\nAlways ensure at least 48 hours of rest between training the same muscle group.",
        "### ⏱️ Progression & Rest Parameters\n\nTo keep seeing results, incorporate **Progressive Overload**:\n\n* **Increase Resistance**: Gradually add weight when you can perform the top end of your rep range with perfect form.\n* **Increase Volume**: Add an extra set or extra repetitions over a cycle of 3-4 weeks.\n* **Rest Guidelines**: Rest 60-90 seconds for isolation/hypertrophy exercises, and 2-3 minutes for heavy compound lifts."
    ],
    "weight_loss": [
        "### 🔥 Weight Loss Science\n\nWeight loss is achieved through a sustained calorie deficit. Here is a sustainable approach:\n\n1. **Nutrition First**: Calculate your Total Daily Energy Expenditure (TDEE) and subtract 300-500 calories for a safe weight loss rate of 0.5 to 1 lb per week.\n2. **High-Protein Intake**: Consume 0.8g to 1.0g of protein per pound of body weight to preserve lean muscle tissue while losing fat.\n3. **Resistance Training**: Lift weights 3-4 times a week to signals your body to keep muscle and burn fat.\n4. **NEAT & Cardio**: Increase Non-Exercise Activity Thermogenesis (walking more, standing) and add 2-3 sessions of moderate cardio weekly."
    ],
    "muscle_gain": [
        "### 💪 Hypertrophy & Muscle Gain\n\nTo build muscle efficiently, you need stimulus, nutrients, and recovery:\n\n* **Caloric Surplus**: Eat 200-300 calories above your maintenance level. This provides energy for building new tissue.\n* **Protein & Carbs**: Consume 1g of protein per pound of body weight, and load up on complex carbohydrates to fuel intense workouts.\n* **Training Volume**: Target each muscle group with 10-20 working sets per week, distributed over 2 or 3 training sessions.\n* **Mechanical Tension**: Train close to failure (within 1-3 reps of muscular failure) to recruit high-threshold motor units."
    ],
    "nutrition": [
        "### 🥗 Nutrition & Fueling Guidelines\n\nFueling your body determines 80% of your body composition results:\n\n* **Macronutrient Balance**:\n  * *Protein*: Builds and repairs tissue (Lean meats, eggs, fish, tofu, Greek yogurt).\n  * *Carbohydrates*: Primary source of energy (Oats, brown rice, sweet potatoes, fruits).\n  * *Fats*: Critical for hormone regulation and joint health (Avocados, nuts, olive oil, seeds).\n* **Hydration**: Drink 3-4 liters of water daily. Dehydration by even 2% reduces workout performance by up to 20%.\n* **Whole Foods**: Minimize processed sugars and trans fats. Eat a colorful variety of vegetables for micronutrients."
    ],
    "bmi": [
        "### 📊 Body Mass Index (BMI) & Composition\n\nBMI is a quick general health indicator calculated as weight (kg) divided by height squared (m²):\n\n* **Underweight**: < 18.5\n* **Normal weight**: 18.5 – 24.9\n* **Overweight**: 25.0 – 29.9\n* **Obese**: 30.0 or higher\n\n> [!NOTE]\n> BMI does not distinguish between muscle mass and fat mass. A highly muscular athlete may have a high BMI but very low body fat. Pair BMI checks with body fat percentage or waist-to-hip ratio measurements for a better picture."
    ],
    "cardio": [
        "### 🏃‍♂️ Cardiovascular Training\n\nCardio improves heart health, endurance, and aids recovery:\n\n* **LISS (Low-Intensity Steady State)**: 30-60 minutes of brisk walking, cycling, or swimming at 50-70% max heart rate. Excellent for fat burning and active recovery.\n* **HIIT (High-Intensity Interval Training)**: Short bursts (e.g., 30s sprint, 60s jog) repeated for 15-20 minutes. Boosts metabolism and cardiovascular capacity in minimal time.\n* **Weekly Target**: Aim for at least 150 minutes of moderate activity or 75 minutes of vigorous activity weekly."
    ],
    "strength": [
        "### 🏋️‍♀️ Strength Training Principles\n\nTo build pure strength, prioritize these concepts:\n\n* **Compound Lifts**: Build your program around squats, deadlifts, bench presses, and overhead presses.\n* **Rep Range**: Focus on lower rep ranges (3-6 reps per set) with heavier loads (80-90% of your 1-Rep Max).\n* **Longer Rest Times**: Rest 2-4 minutes between heavy strength sets to allow ATP-CP energy systems to fully restore.\n* **Systematic Rest**: Avoid training to absolute failure on every set, which overtaxes the central nervous system."
    ],
    "stretch": [
        "### 🤸 Stretching & Flexibility\n\nFlexibility is key to maintaining healthy joints and posture:\n\n* **Dynamic Stretching (Pre-Workout)**: Active movements like leg swings, arm circles, and walking lunges to warm up joints and muscles.\n* **Static Stretching (Post-Workout)**: Holding a stretch for 20-30 seconds to relax muscles and lengthen fibers. Do not bounce.\n* **SMR (Self-Myofascial Release)**: Use a foam roller on tight muscles like lats, calves, and quads to release trigger points."
    ],
    "warmup": [
        "### 🔥 Effective Warm-Up Protocol\n\nNever skip your warm-up! A solid 5-10 minute warm-up increases core temperature and activates muscles:\n\n1. **General Cardio (3-5 mins)**: Light jogging, cycling, or rowing to increase heart rate.\n2. **Dynamic Mobility (3 mins)**: World's greatest stretch, hip hinges, and deep squats to lubricate joint capsules.\n3. **Muscle Activation (2 mins)**: Glute bridges, planks, or light band work to wake up key stabilizers.\n4. **Warm-up Sets**: Perform 1-2 light sets of your first exercise before starting your heavy working sets."
    ],
    "recovery": [
        "### 😴 Recovery & Regeneration\n\nYou don't grow in the gym; you grow during recovery:\n\n* **Sleep**: Aim for 7-9 hours of high-quality sleep. Growth hormone release peaks during deep sleep stages.\n* **Active Recovery**: Light activities (walking, stretching) increase blood flow and flush metabolic waste without adding stress.\n* **Hydration & Electrolytes**: Drink water and replenish sodium, potassium, and magnesium post-exercise.\n* **Stress Management**: High chronic stress increases cortisol, which impairs muscle repair and fat loss."
    ],
    "injury": [
        "### 🛡️ Injury Prevention Strategies\n\nTrain smart to train forever. Follow these preventative tips:\n\n* **Check Your Ego**: Do not lift weights that force you to sacrifice form. Keep control.\n* **Warm Up and Cool Down**: Always prepare your joints and cool them down with static stretching.\n* **Listen to Your Body**: Learn to differentiate between standard muscle soreness (DOMS) and joint/tendon pain. If it pinches, hurts, or throbs, stop!\n* **Balanced Training**: Ensure you train opposing muscle groups equally (e.g., balance chest presses with back rows) to prevent muscle imbalances."
    ],
    "motivation": [
        "### 🌟 Daily Fitness Motivation\n\n> \"Discipline will take you where motivation cannot.\"\n\nRemember these points when you feel like skipping a workout:\n\n* **Focus on Consistency**: A mediocre workout completed is infinitely better than a perfect workout missed.\n* **Remember Your 'Why'**: Reflect on why you started—whether it's for longevity, self-confidence, or energy.\n* **Track Small Wins**: Record your weight, reps, or how you feel. Small progress accumulates into massive transformation.\n* **Rule of 5 Minutes**: Tell yourself you'll train for just 5 minutes. Usually, once you start, you'll complete the session!",
        "### 🚀 Cultivating the Athletic Mindset\n\n* **Forgive Slip-ups**: A single bad meal or missed day doesn't ruin your progress. Just get right back on track with the next choice.\n* **Process Over Product**: Fall in love with the daily habits of drinking water, moving, and resting, and the physical results will follow naturally."
    ]
}

def ask_coach(message: str) -> str:
    """
    Returns an answer from the Gemini LLM or falls back to an intelligent keyword matching system.
    """
    # 1. Try LLM if configured
    if GEMINI_API_KEY:
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            prompt = (
                "You are an expert AI Fitness Coach and certified personal trainer. "
                "Answer the following fitness question with professional, encouraging, and detailed guidelines. "
                "Use markdown formatting, bullet points, and clean structure. Keep the advice actionable. "
                f"Question: {message}"
            )
            response = model.generate_content(prompt)
            if response and response.text:
                return response.text
        except Exception as e:
            print(f"Gemini generation failed, falling back to rule-based system: {e}")
            
    # 2. Rule-based chatbot fallback
    msg_lower = message.lower()
    
    # Analyze keywords
    if any(k in msg_lower for k in ["technique", "form", "posture", "position", "how to lift", "tempo"]):
        return random.choice(FALLBACK_DATABASE["technique"])
    elif any(k in msg_lower for k in ["plan", "schedule", "routine", "split", "program", "structure"]):
        return random.choice(FALLBACK_DATABASE["plan"])
    elif any(k in msg_lower for k in ["weight loss", "lose weight", "dieting", "fat loss", "burn fat", "deficit", "tdee"]):
        return FALLBACK_DATABASE["weight_loss"][0]
    elif any(k in msg_lower for k in ["muscle", "gain", "build", "hypertrophy", "size", "bulking", "surplus"]):
        return FALLBACK_DATABASE["muscle_gain"][0]
    elif any(k in msg_lower for k in ["nutrition", "eat", "protein", "diet", "macros", "carbs", "fats", "meal"]):
        return FALLBACK_DATABASE["nutrition"][0]
    elif any(k in msg_lower for k in ["bmi", "body mass", "obese", "overweight", "height"]):
        return FALLBACK_DATABASE["bmi"][0]
    elif any(k in msg_lower for k in ["cardio", "running", "jogging", "swimming", "liss", "hiit"]):
        return FALLBACK_DATABASE["cardio"][0]
    elif any(k in msg_lower for k in ["strength", "powerlifting", "heavy", "lift", "compound"]):
        return FALLBACK_DATABASE["strength"][0]
    elif any(k in msg_lower for k in ["stretch", "flexibility", "mobility", "foam roll", "smr"]):
        return FALLBACK_DATABASE["stretch"][0]
    elif any(k in msg_lower for k in ["warm-up", "warm up", "activate", "lubricate"]):
        return FALLBACK_DATABASE["warmup"][0]
    elif any(k in msg_lower for k in ["recovery", "sleep", "rest", "rest time", "sore", "doms"]):
        return FALLBACK_DATABASE["recovery"][0]
    elif any(k in msg_lower for k in ["injury", "hurt", "prevent", "pain", "joints"]):
        return FALLBACK_DATABASE["injury"][0]
    elif any(k in msg_lower for k in ["motivation", "inspire", "lazy", "skip", "quote", "discipline"]):
        return random.choice(FALLBACK_DATABASE["motivation"])
        
    # Default responsive fallback
    return (
        "### 👋 Hello from your AI Fitness Coach!\n\n"
        "I'm here to support your fitness journey. I can provide detailed guidance on a variety of topics. "
        "Try asking me about:\n\n"
        "* **Exercise Techniques** (e.g., \"How can I improve my squat technique?\")\n"
        "* **Workout Planning** (e.g., \"How should I set up a 4-day workout split?\")\n"
        "* **Weight Loss & Nutrition** (e.g., \"What's the best nutrition plan for losing body fat?\")\n"
        "* **Muscle Gain** (e.g., \"What are the main principles of building muscle?\")\n"
        "* **BMI, Recovery, Cardio, and Stretching**\n\n"
        "Tell me a bit about your current goals and how I can help you today!"
    )
