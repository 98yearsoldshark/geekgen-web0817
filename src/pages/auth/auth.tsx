import React, { useState } from "react";
import Icon from "../../../public/智臻.svg";
import ContinuousTabs from "../../common/components/tabs/continuous-tabs.tsx";
import Input from "../../common/components/input.tsx";
import { toast } from "../../common/utils/toast.util.tsx";
import { useNavigate } from "react-router-dom";
import {UserLevel, UserRole, UserSignUpData} from "../../api/types/auth.types.ts";
import { login, signup } from "../../api/methods/auth.methods.ts";
import Select from "../../common/components/select.tsx";
import UserRoleRadio from "./components/user-role-radio.tsx";

export default function Auth() {

	const initUserData = {
		'username': '',
		'password': '',
		'againPassword': '',
		'level': '四级' as UserLevel,
		'role': 'student' as UserRole,
		'school': '北京邮电大学',
		'name': ''
	};

	const [userData, setUserData] = useState(initUserData);
	const [isProcessing, setIsProcessing] = useState<boolean>(false);

	const navigate = useNavigate();

	function handleLogin() {
		setIsProcessing(true);
		login(userData.username, userData.password).then(response => {
			sessionStorage.setItem('login', 'true');
			localStorage.setItem('user:role', response.role);
			localStorage.setItem('user:level', response.level);
			localStorage.setItem('token', response.token);
			localStorage.setItem('tokenCreateTime', String(new Date().getTime()));
			toast.info('登录成功');
			setUserData(initUserData);
			navigate('/');
		}).catch(error => {
			toast.error(`登录失败: ${error.message}`);
		}).finally(() => {
			setIsProcessing(false);
		});
	}

	function handleSignUp() {
		// 参数校验
		if (userData.password !== userData.againPassword) {
			toast.error('两次输入密码不同');
			return;
		}

		setIsProcessing(true);
		const userSignUpData = {
			username: userData.username,
			password: userData.password,
			level: userData.level,
			role: userData.role,
			school: userData.school,
			name: userData.name
		} as UserSignUpData;

		signup(userSignUpData).then(response => {
			sessionStorage.setItem('login', 'true');
			localStorage.setItem('user:role', response.role);
			localStorage.setItem('user:level', response.level);
			localStorage.setItem('token', response.token);
			localStorage.setItem('tokenCreateTime', String(new Date().getTime()));
			toast.info('注册成功');
			setUserData(initUserData);
			navigate('/');
		}).catch((error: Error) => {
			toast.error(`注册失败: ${error.message}`);
		}).finally(() => {
			setIsProcessing(false);
		});
	}

	const pageTabs = {
		'登录': 'login',
		'注册': 'signup'
	};

	const levelOptions = [
		{value: '小学', label: '小学'},
		{value: '初中', label: '初中'},
		{value: '高中', label: '高中'},
		{value: '四级', label: '四级'},
		{value: '六级', label: '六级'},
		{value: '考研', label: '考研'}
	];

	return (
		<div className="w-screen h-screen bg-white relative px-10 select-none">
			<div className="w-full max-w-[300px] absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
				<div className="flex flex-col gap-5 items-center">
					{/* 标题 */}
					<h1 className="w-full text-center mb-10 text-4xl font-bold">
						<img src={Icon} alt="智臻" className="size-16 inline-block mr-2" />
						智臻
					</h1>
					{/* 登录、注册页面 */}
					<ContinuousTabs tabs={pageTabs} isLoading={false}>
						{(value) =>
							<form className={`flex flex-col gap-4 items-center`}
								action="" onSubmit={
									(e: React.FormEvent<HTMLFormElement>) => {
										e.preventDefault();
										if (value === 'login') {
											handleLogin();
										} else if (value === 'signup') {
											handleSignUp();
										}
									}
								}>
								<Input label="用户名" type="text" required={true} value={userData.username} placeholder="请输入用户名"
									onChange={(value) => setUserData({ ...userData, username: value })} />
								<Input label="密码" type="password" required={true} value={userData.password} placeholder="请输入密码"
									onChange={(value) => setUserData({ ...userData, password: value })} />
								{
									value === 'signup' &&
									<>
										<Input label="密码" type="password" required={true} value={userData.againPassword} placeholder="请再次输入密码"
											onChange={(value) => setUserData({ ...userData, againPassword: value })} />

										{/* <div className="w-full flex items-center">
											// dTODO 麻了对checkbox不熟，你看看这里怎么改点击标签也能选中
											<input title="isBYS" type="checkbox" className="size-6" checked={userData.isBYR}
												onChange={(value) => setUserData({ ...userData, isBYR: value })} />
											<label htmlFor="isBYS"> 我是北邮人 </label>
										</div> */}

										<Select label="等级" value={userData.level} onChange={(value) => setUserData({ ...userData, level: value as UserLevel })} options={levelOptions} />
										<UserRoleRadio label={"角色"} value={userData.role} onChange={(value) => setUserData({ ...userData, role: value })} />
										<Input label="学校" type="text" required={true} value={userData.school}
													 placeholder="请输入你所在的学校名称" onChange={(value) => setUserData({ ...userData, school: value })} />
										<Input label="姓名" type="text" required={true} value={userData.name}
													 placeholder="请输入你的真实名称" onChange={(value) => setUserData({ ...userData, name: value })} />
									</>
								}
								<button type="submit" 
									className={`btn-scale btn-black px-20 py-2 mx-auto rounded-md ${
										isProcessing ? 'opacity-50 cursor-not-allowed' : ''
									}`}
									disabled={isProcessing}
								>
									{isProcessing ? (
										<div className="flex items-center justify-center gap-2">
											<div className="animate-spin h-6 w-6 border-4 border-black border-t-transparent rounded-full"></div>
											正在处理中...
										</div>
									) : (
										'确认'
									)}
								</button>
							</form>
						}
					</ContinuousTabs>
				</div>
			</div>
		</div>
	);
}
