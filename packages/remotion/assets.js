// What a film's components load (@motionhub/runtime 0.12's useAsset) held in Remotion's render: while anything loads, a
// delayRender handle is open, so Remotion photographs no frame without it; a load that fails cancels the render with its error,
// which names the asset. Remotion's functions are given, so this needs no Remotion to be tested.
import {ASSET_TIMEOUT} from '@motionhub/runtime';

/**
 * Holds Remotion's render while `assets` (createAssets()) has something loading, by `remotion`'s delayRender, continueRender and
 * cancelRender; a load still running after `seconds` cancels it. Returns the call that stops holding.
 */
export function holdRender(assets, {delayRender, continueRender, cancelRender}, seconds = ASSET_TIMEOUT) {
  let held = null, cancelled = false;
  const cancel = (error) => { if (!cancelled) { cancelled = true; cancelRender(error); } };
  const hold = () => {
    if (held !== null || cancelled) return;
    // a load that failed before anything was held fails the render all the same: settle rejects with it
    if (!assets.pending().length) { assets.settle(seconds).catch(cancel); return; }
    const handle = held = delayRender(`loading ${assets.pending().join(', ')}`, {timeoutInMilliseconds: (seconds + 10) * 1000});
    assets.settle(seconds).then(
      // after a task, React has drawn what loaded: what that shows and loads is held before this handle lets go
      () => setTimeout(() => { held = null; hold(); continueRender(handle); }, 0),
      cancel);
  };
  return assets.subscribe(hold);
}
