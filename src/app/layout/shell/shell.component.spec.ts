import { provideHttpClient, withXhr } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ShellComponent } from './shell.component';

describe('ShellComponent', () => {
  it('lets the browser open the menu links in a new tab', () => {
    TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [provideRouter([]), provideHttpClient(withXhr())],
    });
    const fixture = TestBed.createComponent(ShellComponent);
    fixture.detectChanges();

    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('.sidebar a'));
    expect(links.length).toBe(5);

    const cancelled: boolean[] = [];
    // Runs after every other handler, and stops the test browser from really opening a tab.
    const listener = (event: Event) => {
      cancelled.push(event.defaultPrevented);
      event.preventDefault();
    };
    window.addEventListener('click', listener);
    links.forEach((link) =>
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true, ctrlKey: true })),
    );
    window.removeEventListener('click', listener);

    expect(cancelled).toEqual([false, false, false, false, false]);
  });
});
