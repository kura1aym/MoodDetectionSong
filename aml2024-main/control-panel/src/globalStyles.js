import { createGlobalStyle } from 'styled-components';

const GlobalStyle = createGlobalStyle`
    :root {
        --primary-color: #4CAF50;
        --secondary-color: #cdd0d3;
        --base-color: #1f2937;
        --component-color: #2a3a4d;
        --text-color: white;
        --font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';
        --button-padding: 10px 20px;
        --button-border-radius: 5px;
        --button-font-weight: bold;
    }

    body {
        margin: 0;
        font-family: var(--font-family);
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        color: var(--text-color);
    }

    code {
        font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New', monospace;
    }

    button {
        color: var(--text-color);
        border-radius: var(--button-border-radius);
        border: none;
        border-style: none;
        padding: var(--button-padding);
        cursor: pointer;
        background-color: var(--primary-color);
        font-weight: var(--button-font-weight);
    }

    .grid-container {
        display: grid;
        gap: 1px;
        background-color: var(--secondary-color);
    }

    .grid-item {
        background-color: var(--text-color);
    }

    /* Globale Klasse */
    .global-class {
        color: red;
        font-size: 16px;
    }
`;

export default GlobalStyle;