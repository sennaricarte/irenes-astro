/**
 * Medição (GTM) inativa por padrão.
 *
 * Só é considerada ativa quando PUBLIC_GTM_ID contém um ID válido de
 * container do Google Tag Manager. Sem ID válido — variável ausente,
 * vazia ou placeholder — nenhum banner é exibido, nenhum script do GTM
 * é carregado e nenhum cookie de medição é criado.
 *
 * Ativação: ver seção "Medição e consentimento" no README.
 */
function validGtmId(raw: unknown): string | null {
	if (typeof raw !== 'string') return null;
	const id = raw.trim().toUpperCase();
	if (!/^GTM-[A-Z0-9]{4,10}$/.test(id)) return null;
	const suffix = id.slice(4);
	// Rejeita placeholders óbvios (GTM-XXXXXXX, GTM-0000000, GTM-AAAAAAA...).
	if (/X{3,}/.test(suffix)) return null;
	if (/^(.)\1+$/.test(suffix)) return null;
	return id;
}

export const GTM_ID: string | null = validGtmId(import.meta.env.PUBLIC_GTM_ID);

export const measurementEnabled: boolean = GTM_ID !== null;

/** @id estável da Organization nos dados estruturados. */
export const ORGANIZATION_ID = 'https://irenes.com.br/#organization';
