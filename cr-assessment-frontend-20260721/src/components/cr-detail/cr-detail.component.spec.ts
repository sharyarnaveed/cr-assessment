import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CrDetailComponent } from './cr-detail.component';
import { SessionService } from '../../session/session.service';
import { users } from '../../api/fixtures';
import { ReqUser } from '../../models/cr.models';
import { CrApiService } from '../../api/cr-api.service';
const flush = () => new Promise((r) => setTimeout(r, 0));

async function render(user: ReqUser, id: string): Promise<ComponentFixture<CrDetailComponent>> {
	TestBed.configureTestingModule({
		imports: [CrDetailComponent],
		providers: [{ provide: SessionService, useValue: { user } }],
	});
	await TestBed.compileComponents();
	const fixture = TestBed.createComponent(CrDetailComponent);
	fixture.componentInstance.id = id;
	fixture.detectChanges(); // ngOnInit -> load()
	await flush(); // let the mock API resolve
	fixture.detectChanges(); // render the loaded state
	return fixture;
}

describe('CrDetailComponent', () => {
	it('loads and renders the change request title', async () => {
		const fixture = await render(users.approver, 'CR-1');
		expect(fixture.nativeElement.querySelector('.cr-detail__header h2').textContent).toContain('Add 1 unit of SKU-A');
	});

	it('disables Approve for a read-only viewer on a pending CR', async () => {
		const fixture = await render(users.viewer, 'CR-1'); // viewer: cr_r_o only; CR-1 is PENDING_APPROVAL
		const approveBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.cr-actions__approve');
		expect(approveBtn.disabled).toBe(true);
	});
	it('renders the approval timeline in chronological order', async () => {
	const fixture = await render(users.approver, 'CR-1');

	const actions = Array.from(
		fixture.nativeElement.querySelectorAll('.cr-timeline__action')
	).map((el: HTMLElement) => el.textContent?.trim());

	expect(actions).toEqual([
		'CREATE',
		'SUBMIT',
		'SEND_FOR_APPROVAL',
	]);
});

it('keeps the reject button disabled until a reason is entered', async () => {
	const fixture = await render(users.approver, 'CR-1');
	const component = fixture.componentInstance;

	const rejectBtn: HTMLButtonElement =
		fixture.nativeElement.querySelector('.cr-actions__reject-btn');

	expect(rejectBtn.disabled).toBe(true);

	component.rejectControl.setValue('Budget exceeds approved amount');
	fixture.detectChanges();

	expect(rejectBtn.disabled).toBe(false);
});

it('approves a pending change request', async () => {
	const fixture = await render(users.approver, 'CR-1');
	const component = fixture.componentInstance;

	await component.approve();
	fixture.detectChanges();

	expect(component.detail?.status).toBe('APPROVED');
	expect(component.timeline.some((t) => t.action === 'APPROVE')).toBe(true);
});

it('rejects a pending change request', async () => {
	const fixture = await render(users.approver, 'CR-1');
	const component = fixture.componentInstance;

	component.rejectControl.setValue('Budget exceeded');

	await component.reject();
	fixture.detectChanges();

	expect(component.detail?.status).toBe('REJECTED');
	expect(component.timeline.some((t) => t.action === 'REJECT')).toBe(true);
});

it('shows an error when approval fails', async () => {
	TestBed.configureTestingModule({
		imports: [CrDetailComponent],
		providers: [{ provide: SessionService, useValue: { user: users.approver } }],
	});

	await TestBed.compileComponents();

	const api = TestBed.inject(CrApiService);

	const fixture = TestBed.createComponent(CrDetailComponent);
	fixture.componentInstance.id = 'CR-1';

	fixture.detectChanges();
	await flush();
	fixture.detectChanges();

	// Make the NEXT call (approve) fail.
	api.failNext = true;

	await fixture.componentInstance.approve();
	fixture.detectChanges();

	expect(fixture.nativeElement.querySelector('.cr-actions__error')).not.toBeNull();
});
});
