/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { CancelablePromise } from '../core/CancelablePromise';
import type { BaseHttpRequest } from '../core/BaseHttpRequest';
export class BillingService {
    constructor(public readonly httpRequest: BaseHttpRequest) {}
    /**
     * @returns any Returns subscription info
     * @throws ApiError
     */
    public billingControllerSubscription(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/billing/subscription',
        });
    }
    /**
     * @returns any Cancel the organization subscription
     * @throws ApiError
     */
    public billingControllerCancelSubscription(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'DELETE',
            url: '/v1/billing/subscription',
        });
    }
    /**
     * @returns any Update subscription plan (downgrade/upgrade)
     * @throws ApiError
     */
    public billingControllerUpdateSubscription({
        requestBody,
    }: {
        requestBody: {
            /**
             * New plan ID
             */
            planId: string;
        },
    }): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'PATCH',
            url: '/v1/billing/subscription',
            body: requestBody,
            mediaType: 'application/json',
        });
    }
    /**
     * @returns any Stripe portal URL
     * @throws ApiError
     */
    public billingControllerPortal(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'GET',
            url: '/v1/billing/portal',
        });
    }
    /**
     * @returns any Creates a new checkout session
     * @throws ApiError
     */
    public billingControllerCheckout(): CancelablePromise<any> {
        return this.httpRequest.request({
            method: 'POST',
            url: '/v1/billing/checkout-session',
        });
    }
}
