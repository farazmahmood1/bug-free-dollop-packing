import { Fragment } from "react";

/** Text with links in it. rich("Read the <a>terms</a>.", (words) => <Link href="/terms">{words}</Link>) */
export const rich = (text: string, ...wrap: ((words: string) => React.ReactNode)[]) =>
  text.split(/(<[a-c]>.*?<\/[a-c]>)/).map((part, i) => {
    const [, letter, words] = part.match(/^<([a-c])>(.*)<\/[a-c]>$/) ?? [];
    return <Fragment key={i}>{letter ? wrap["abc".indexOf(letter)](words) : part}</Fragment>;
  });
