import type { Theme } from "@earendil-works/pi-coding-agent";
import { Text } from "@earendil-works/pi-tui";

export class ThemedTextWidget extends Text {
  private readonly theme: Theme;
  private readonly renderText: (theme: Theme) => string;
  private stale = true;

  constructor(theme: Theme, renderText: (theme: Theme) => string) {
    super("", 0, 0);
    this.theme = theme;
    this.renderText = renderText;
  }

  override invalidate() {
    super.invalidate();
    this.stale = true;
  }

  override render(width: number) {
    if (this.stale) {
      this.setText(this.renderText(this.theme));
      this.stale = false;
    }
    return super.render(width);
  }
}
