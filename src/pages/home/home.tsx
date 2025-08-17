import HomeNaviTab, { HomeNaviTabProps } from './components/home-navi-tab.tsx';
import { useNavigate } from "react-router-dom";
import Icon from "../../../public/智臻.svg";

export default function Home() {
	const navigate = useNavigate();

	const tabs: HomeNaviTabProps[] = [
		{ title: '班级页面', icon: '😎', onClick: () => navigate('/class')},
		{ title: '单词查询', icon: '🧐', onClick: () => navigate('/query') },
		{ title: '阅读练习', icon: '📖', onClick: () => navigate('/read') },
		{ title: 'AI对话', icon: '🤗', onClick: () => navigate('/chat') },
		{ title: '单词复习', icon: '🤓', onClick: () => navigate('/review') },
		{ title: '作文批改', icon: '✏️', onClick: () => navigate('/essay-correction') },
		{ title: '退出登录', icon: '😭', onClick: () => { localStorage.clear(); sessionStorage.clear(); navigate('/auth'); } },
		{ title: '问题反馈', icon: '❓', onClick: () => window.open('https://bw4bdu09z49.feishu.cn/share/base/form/shrcnMqHz0kn3K5C9YqTEx3fQTm', '_blank') },
		{ title: '关于我们', icon: '👀', onClick: () => window.open('https://docs.qq.com/slide/DWER6RWhJVFRib0Rs', '_blank') }
	];

	return (
		<div className="w-screen h-screen relative">
			<div className="absolute left-1/2 top-[50%] -translate-x-1/2 -translate-y-1/2
			 flex flex-col items-center gap-4">
				<h1 className="w-full text-center pl-2 pr-10 mb-1 text-4xl font-bold select-none">
					<img src={Icon} alt="智臻" className="size-16 inline-block mr-2" />
					智臻
				</h1>
				{
					tabs.map((tab, index) =>
						<HomeNaviTab key={index} {...tab} />
					)
				}
			</div>
		</div>
	);
}