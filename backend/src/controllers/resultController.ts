import { Request, Response, NextFunction } from 'express';
import Result from '../models/Result';
import FormSubmission from '../models/FormSubmission';
import { resultService } from './resultService';
export const resultSubmit = async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.email;
    const { messages } = req.body; // array of strings (callouts) from frontend/FastAPI

    try {
        const forms = await FormSubmission.find({ userId });
        if (!forms || forms.length === 0) {
            return res.status(404).json({ message: 'Form not found for the user' });
        }

        // We only process the LAST form submission for efficiency as per typical flow, 
        // or loop all if required. Assuming we want to attach results to the latest form.
        // The original code looped all forms which might be redundant if we just filled one.
        // Let's stick to the latest one or loop if the user insists on all unmatched forms.
        // Given the prompt implies "latest result", let's attach to the latest form.

        const latestForm = forms[forms.length - 1];

        // Static data structure to map the messages onto
        const baseSteps = [
            { icon: '⚖️', title: `Your Body Fat - Percentage Is ${latestForm.fatScale}%`, subtitle: 'Here’s Why That Matters', image: 'card1_img1.png', description: 'Your body fat percentage gives a clearer picture than BMI alone. It tells us how much of your body is lean mass (muscle, organs, bone) vs stored fat. Too much stored fat doesn’t just affect how you look — it impacts your energy, hormone balance, and ability to burn fat efficiently.' },
            { icon: '📊', title: `Your BMI is ${latestForm.bmi}`, subtitle: 'What That Means', image: 'card2_img2.png', description: 'BMI (Body Mass Index) is a quick way to estimate how your weight might affect your health based on your height and weight. When your BMI is too high, your body may store more fat than it uses. That can slow your metabolism, drain your energy, and make fat loss harder even if you’re putting in effort.' },
            { icon: '🔥', title: `You Should Be Eating Around ${latestForm.calorie} Calories`, subtitle: 'But Not All Calories Are Equal', image: 'card3_img3.png', description: 'Your body burns calories just to stay alive — that’s your BMR. Add in movement, and you burn even more. Eat less than you burn? You lose weight. Eat more? You store it. Simple math, but the type of calories still makes or breaks your results. Most people eat low-quality calories that spike cravings, crash energy, and cause fat to stick — even if they’re technically under their daily limit.' },
            { icon: '💧', title: `Your Body Needs ${latestForm.water} Cups of Water Daily`, subtitle: 'Here’s Why That Matters', image: 'card4_img4.png', description: 'Hydration is a fat-burning multiplier. Without enough water, your body holds onto toxins, slows digestion, and burns fat less efficiently. Even mild dehydration can feel like fatigue, hunger, or sugar cravings. You’re not lazy — you’re likely under-hydrated.' },
            { icon: '📉', title: `You Could Be Losing ${latestForm.weightLoss} lbs / week`, subtitle: 'With the Right Fuel Source', image: 'card5_img5.png', description: 'This is your potential, what your body could lose if it’s in fat-burning mode. But that depends on getting your metabolism working with you, not against you. Low energy, stubborn cravings, and slow progress usually mean your body is still burning sugar instead of fat — and that keeps weight loss stuck.' },
            { icon: '⏳', title: `You Could See Results in as Little as ${latestForm.days} Days`, subtitle: 'Here’s Why That Matters', image: 'card6_img6.png', description: 'Visible change doesn’t take forever — when your metabolism shifts, your body can start dropping bloat, water weight, and fat surprisingly fast. It’s not about how long you try — it’s about whether your body’s actually set up to change. The wrong plan wastes months.' }
        ];

        let steps;

        if (messages && Array.isArray(messages) && messages.length > 0) {
            // Use provided messages
            steps = baseSteps.map((step, index) => ({
                ...step,
                image: step.image, // Keep the image from baseSteps
                callouts: messages[index] || '' // Map message by index
            }));
        } else {
            // Fallback to old service logic if no messages provided (e.g. legacy calls)
            // ensure we await the service
            const r = await resultService(latestForm);
            // map to serializable step objects (schema expects strings)
            steps = (r || []).map((it: any) => ({
                icon: it.icon ?? '',
                title: typeof it.title === 'string' ? it.title : String(it.title ?? ''),
                subtitle: it.subtitle ?? '',
                description: it.description ?? '',
                image: typeof it.image === 'string' ? it.image : '',
                callouts: typeof it.callouts === 'function' ? it.callouts() : String(it.callouts ?? ''),
            }));
        }

        const newResult = new Result({
            userId,
            formSubmissionId: latestForm._id?.toString(),
            steps,
        });

        await newResult.save();

        return res.status(201).json({ message: 'Results generated successfully', result: newResult });
    } catch (error) {
        return next(error);
    }
}

export const getById = async (req: Request, res: Response, next: NextFunction) => {
    const userId = (req as any).user.email;
    try {
        const results = await Result.find({ userId });
        if (!results) {
            return res.status(404).json({ message: 'Results not found' });
        }
        res.status(200).json({ message: 'Results fetched successfully', results });
    } catch (error) {
        return next(error);
    }
}
