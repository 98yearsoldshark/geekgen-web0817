import Markdown from 'react-markdown';

interface ChatContentBubbleProps {
	type: string;
	message: string;
}

export default function ChatContentBubble({ type, message }: ChatContentBubbleProps) {
	return (
		<div className={`w-full flex ${type === 'user' ? 'justify-end' : 'justify-start'}`}>
			<Markdown className={`
				prose prose-gray lg:prose-2xl
				px-3.5 py-2 rounded-md border-2 border-black leading-loose select-text text-wrap text-justify shadow-md
				${type === 'user' ? 'w-fit rounded-br-none bg-gray-700 text-white' : 'w-full rounded-bl-none bg-white'}`}>
				{message}
			</Markdown>
		</div>
	)
}