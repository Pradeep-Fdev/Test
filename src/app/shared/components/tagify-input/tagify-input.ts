import {
  Component,
  ElementRef,
  forwardRef,
  inject,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-tagify-input',
  templateUrl: './tagify-input.html',
  styleUrl: './tagify-input.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TagifyInput),
      multi: true,
    },
  ],
})
export class TagifyInput implements OnInit, OnDestroy, ControlValueAccessor {
  @ViewChild('inputEl', { static: true }) inputEl!: ElementRef<HTMLInputElement>;

  /** Whitelist of suggested tags shown in the dropdown */
  @Input() whitelist: string[] = [];
  /** Placeholder shown when the input is empty */
  @Input() placeholder = 'Add tags…';
  /** Maximum number of tags allowed (0 = unlimited) */
  @Input() maxTags = 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private tagify: any = null;
  private disabled = false;
  private pendingTags: string[] = [];

  private onChange: (v: string[]) => void = () => {};
  private onTouched: () => void = () => {};

  ngOnInit(): void {
    import('@yaireo/tagify').then(({ default: Tagify }) => {
      const maxTagsOption = this.maxTags > 0 ? { maxTags: this.maxTags } : {};

      this.tagify = new Tagify(this.inputEl.nativeElement, {
        whitelist: this.whitelist,
        placeholder: this.placeholder,
        dropdown: {
          enabled: this.whitelist.length ? 1 : 0,
          closeOnSelect: false,
        },
        ...maxTagsOption,
      });

      this.tagify.on('change', () => {
        const tags = this.tagify.value.map((t: { value: string }) => t.value);
        this.onChange(tags);
        this.onTouched();
      });

      if (this.pendingTags.length) {
        this.tagify.addTags(this.pendingTags);
        this.pendingTags = [];
      }

      if (this.disabled) {
        this.tagify.setReadonly(true);
      }
    });
  }

  ngOnDestroy(): void {
    this.tagify?.destroy();
  }

  // ControlValueAccessor
  writeValue(tags: string[]): void {
    if (!this.tagify) {
      this.pendingTags = Array.isArray(tags) ? tags : [];
      return;
    }
    this.tagify.removeAllTags();
    if (Array.isArray(tags) && tags.length) {
      this.tagify.addTags(tags);
    }
  }

  registerOnChange(fn: (v: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this.tagify) {
      this.tagify.setReadonly(isDisabled);
    }
  }
}
