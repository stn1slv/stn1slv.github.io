import { getInfographics } from '../../../lib/infographics.mjs';

export const getStaticPaths = () => getInfographics().map(({ name, html }) => ({ params: { name }, props: { html } }));

export const GET = ({ props }: { props: { html: string } }) =>
  new Response(props.html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
