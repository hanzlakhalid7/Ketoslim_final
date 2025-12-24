import mongoose, {Schema,Document} from 'mongoose';

export interface IResult extends Document{
    userId:string;
    formSubmissionId:string;
    steps: Array<{icon:string, title:string, subtitle:string, image:string, description:string, callouts:string}>;
    createdAt: Date;

}

const resultSchema = new Schema<IResult>(
    {
        userId: { type: String, required: true },
        formSubmissionId: { type: String, required: true },
        steps: [
            {
                icon: { type: String, required: true },
                title: { type: String, required: true },
                subtitle: { type: String, required: true }, 
                description: { type: String, required: true },
                image: { type: String, required: false },
                callouts: { type: String, required: true }
            }
        ]
    },
    { 
        timestamps: true
    }
)

export default mongoose.model<IResult>('Result', resultSchema);