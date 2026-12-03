import { createContext, useContext } from 'react';
import authStorage from 'simple-auth-storage';
import type { IUser, UserData, UserLogin } from '../../types';
import { fetchData } from '../../utils';

const UsersContext = createContext<{
	createUser: (user: UserData) => Promise<IUser>;
	validateUser: (userLogin: UserLogin) => Promise<IUser | null>;
	updateUser: (user: IUser) => Promise<void>;
	getUser: () => IUser | null;
	login: (userLogin: UserLogin) => Promise<IUser | null>;
	isAuthenticated: () => boolean;
}>({ createUser: async () => null, validateUser: async () => null, updateUser: async () => {}, getUser: () => null, login: async () => null, isAuthenticated: () => false });


export const UsersProvider = ({ children }: {children: React.ReactNode}) => {
	const fetchUsers = async () => {
		const data = await fetchData<IUser[]>('http://localhost:3001/users');
		return data;
	};

	const createUser = async (user: UserData) => {
		const checkForDuplicate = await fetchUsers();
		const isDuplicate = checkForDuplicate.some((u: IUser) => u.email === user.email);
		if (isDuplicate) { 
			throw new Error('User already exists');
		}
		const data = await fetchData<IUser, UserData>('http://localhost:3001/users', 'POST', user);
		const token = authStorage.generateToken(data);
		authStorage.saveUser(data, token);
		return data;
	};

	const validateUser = async (userLogin: UserLogin) => {
		const users = await fetchUsers();
		const userFound = users.find((user: IUser) => user.email === userLogin.email);
		if (userFound) {
			return userFound;
		}
		return null;
	};

	const updateUser = async (user: IUser) => {
		const data = await fetchData<IUser, IUser>(`http://localhost:3001/users/${user.id}`, 'PUT', user);
		const token = authStorage.generateToken();
		authStorage.saveUser(data, token);
		return data;
	};

	const login = async (userLogin: UserLogin) => {
		const user = await validateUser(userLogin);
		if (user) {
			const token = authStorage.generateToken(user);
			authStorage.saveUser(user, token);
		}
		return user;
	};

	const getUser = () => {
		const user: IUser | null = authStorage.getUser();
		return user;
	};

	const isAuthenticated = () => {
		const isLoggedIn: boolean = authStorage.isLoggedIn();
		return isLoggedIn;
	};

	return (
		<UsersContext.Provider
			value={{ createUser, validateUser, updateUser, getUser, login, isAuthenticated }}
		>
			{children}
		</UsersContext.Provider>
	);
};

export const useUsers = () => {
	const context = useContext(UsersContext);
	if (!context) {
		throw new Error('useUsers must be used within a UsersProvider');
	}
	return context;
};
