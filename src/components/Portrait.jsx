import { toPublicUrl } from '../utils/siteContent';

function moveLens(event) {
  if (event.pointerType === 'touch') return;
  const art = event.currentTarget;
  const { offsetX, offsetY } = event.nativeEvent;
  art.style.setProperty('--lens-x', `${offsetX}px`);
  art.style.setProperty('--lens-y', `${offsetY}px`);
  art.dataset.reveal = '';
}

function hideLens(event) {
  delete event.currentTarget.dataset.reveal;
}

function Portrait({ profile }) {
  return (
    <>
      <figure className="portrait" tabIndex={profile.avatarCaption ? 0 : undefined}>
        <img src={toPublicUrl(profile.avatarImage)} alt={profile.name} />
        {profile.avatarCaption && (
          <figcaption>
            <span>{profile.avatarCaption.date}</span>{' '}
            {profile.avatarCaption.location}
          </figcaption>
        )}
      </figure>
      <div className="name">
        <h1>
          {profile.displayName || profile.name}
          {profile.chineseName && <span lang="zh-CN">{profile.chineseName}</span>}
        </h1>
        <div className="mountain" aria-hidden="true">
          <span className="mountain-art"
            onPointerEnter={moveLens} onPointerMove={moveLens}
            onPointerLeave={hideLens} onPointerCancel={hideLens}>
            <img src={toPublicUrl('assets/mianzimu.png')} alt="" />
          </span>
        </div>
      </div>
    </>
  );
}

export default Portrait;
