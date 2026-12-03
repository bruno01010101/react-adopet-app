import { useState, useEffect, createContext, useContext } from 'react';
import type { IPet } from '../../types';
import { fetchData } from '../../utils';

const PetsContext = createContext<{ pets: IPet[] }>({ pets: [] });

export const PetsProvider = ({ children }: { children: React.ReactNode }) => {
	const [pets, setPets] = useState<IPet[]>([]);

	const fetchPets = async () => {
		const data = await fetchData<IPet[]>('http://localhost:3001/pets');''
		setPets(data);
	};

	useEffect(() => {
		fetchPets();
	}, []);

	return <PetsContext.Provider value={{ pets }}>{children}</PetsContext.Provider>;
};

export const usePets = () => {
	const context = useContext(PetsContext);
	if (!context) {
		throw new Error('usePets must be used within a PetsProvider');
	}
	return context;
};
