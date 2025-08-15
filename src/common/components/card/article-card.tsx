import { useNavigate } from "react-router-dom";
import SingleWordCard from "./single-word-card";
import {ArticleFace} from "../../../api/types/article.types.ts";
import {BASE_URL} from "../../../api/constants.ts";
import {ArticleLocationState} from "../../../pages/article/types.ts";

interface ArticleCardProps {
	articleFace: ArticleFace;
	keep?: boolean;
}

export default function ArticleCard({ articleFace, keep = false }: ArticleCardProps) {
	const navigate = useNavigate();

	/*function ExampleSentence ({position}: { position: PositionItem }) {
		return (
			<>
				<div className="w-full -mx- mx-auto my-1 border-dashed border-black border-[1px]"/>
				<p className="">
					{
						position.sentence.map((word, index) =>
							<span className={position.wordIndex === index ? "text-red-400 font-bold text-[18px]" : ""} key={index}>
								{isPunct(word) ? '' : ' '}{word}
							</span>
						)
					}
				</p>
			</>
		);
	}*/

	return (
		<div
			className="btn-trans btn-scale-sm w-full p-2 my-2 bg-white rounded-lg shadow-md border-black border-2 flex flex-col gap-2 hover:shadow-lg"
			onClick={() => {
				navigate('/article', {
					state: {
						type: keep ? 'keep' : 'essay',
						articleId: articleFace.articleId
					} as ArticleLocationState
				})
			}}>
			{
				articleFace.banner &&
				<img src={`${BASE_URL}/static/banners/${articleFace.banner}`} alt="" className="w-full h-[calc(35vw)] object-cover" loading="lazy"/>
			}
			<h2 className="text-lg font-bold ">{articleFace.title}</h2>
			{
				articleFace.subtitle &&
				<h2 className="text-lg font-bold ">{articleFace.subtitle}</h2>
			}
			{
				articleFace.tags.length > 0 &&
				<div className="flex flex-wrap gap-2">
					{
						articleFace.tags.map((tag, index) =>
							<SingleWordCard key={index} word={tag}/>
						)
					}
				</div>
			}
		</div>
	);
}