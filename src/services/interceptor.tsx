import { useEffect } from 'react';
import { api } from './api';
import { showApiToast } from '@/helpers/apiToast';

const MUTATION_METHODS = new Set(['post', 'put', 'patch', 'delete']);
let interceptorId: number | null = null;

export const useAxiosInterceptor = () => {
    const isMutationMethod = (method?: string) => {
        if (!method) return false;
        return MUTATION_METHODS.has(method.toLowerCase());
    };

    useEffect(() => {
        if (interceptorId !== null) {
            api.interceptors.response.eject(interceptorId);
            interceptorId = null;
        }

        interceptorId = api.interceptors.response.use(
            (response) => {
                if (isMutationMethod(response.config.method)) {
                    showApiToast(response.data);
                }
                return response;
            },
            (error) => {
                if (isMutationMethod(error.config?.method)) {
                    showApiToast(
                        error.response?.data,
                        'No se pudo completar la solicitud',
                    );
                }
                return Promise.reject(error);
            }
        );

        // Limpia el interceptor al desmontar
        return () => {
            if (interceptorId !== null) {
                api.interceptors.response.eject(interceptorId);
                interceptorId = null;
            }
        };
    }, []);

    return null;
}
