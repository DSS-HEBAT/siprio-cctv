import type { ReactNode } from 'react';

export function Intro({ title, body, action }: {
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return <div className="ws-intro-row">
    <div className="ws-intro">
      <h1>
        {title}
      </h1>
      {body && <p>{body}</p>}
    </div>
    {action && <div className="ws-intro-action">
      {action}
    </div>}
  </div>;
}
