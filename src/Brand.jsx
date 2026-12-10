import React from 'react';

export default function Brand({ onClick }) {
  const content = <><img className="brand-logo" src="/images/unirise-logo.png" alt="" width="44" height="44"/><span className="brand-wordmark">Uni<span>Rise</span></span></>;
  return onClick
    ? <button className="brand" onClick={onClick} aria-label="UniRise home">{content}</button>
    : <a className="brand" href="#/" aria-label="UniRise home">{content}</a>;
}
